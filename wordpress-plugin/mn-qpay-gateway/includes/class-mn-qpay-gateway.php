<?php
/**
 * The QPay payment method shown at checkout.
 *
 * Order meta stored per order (visible to developers only):
 *   _mn_qpay_invoice_id, _mn_qpay_amount, _mn_qpay_created,
 *   _mn_qpay_qr_image, _mn_qpay_qr_text, _mn_qpay_short_url, _mn_qpay_urls
 */

defined( 'ABSPATH' ) || exit;

class MN_QPay_Gateway extends WC_Payment_Gateway {

	/** An unpaid invoice is reused for this long instead of creating a new one. */
	const INVOICE_REUSE_SECONDS = 43200; // 12 hours

	public function __construct() {
		$this->id                 = 'mn_qpay';
		$this->method_title       = 'QPay';
		$this->method_description = 'Customers pay by scanning a QR code with any Mongolian bank app. Payments are verified with the QPay API before the order is marked as paid.';
		$this->has_fields         = false;
		$this->supports           = array( 'products' );
		$this->icon               = '';

		$this->init_form_fields();
		$this->init_settings();

		$this->title       = $this->get_option( 'title' );
		$this->description = $this->get_option( 'description' );
		MN_QPay_Log::$debug = ( 'yes' === $this->get_option( 'debug' ) );

		add_action( 'woocommerce_update_options_payment_gateways_' . $this->id, array( $this, 'process_admin_options' ) );
	}

	public function init_form_fields() {
		$this->form_fields = array(
			'enabled'       => array(
				'title'   => 'Идэвхжүүлэх / Enable',
				'type'    => 'checkbox',
				'label'   => 'QPay төлбөрийг идэвхжүүлэх',
				'default' => 'no',
			),
			'title'         => array(
				'title'   => 'Гарчиг / Title (shown to customers)',
				'type'    => 'text',
				'default' => 'QPay – банкны аппаар QR уншуулж төлөх',
			),
			'description'   => array(
				'title'   => 'Тайлбар / Description',
				'type'    => 'textarea',
				'default' => 'Захиалга баталгаажсаны дараа QR код гарч ирнэ. Ямар ч банкны аппликейшнээр уншуулж төлнө.',
			),
			'sandbox'       => array(
				'title'       => 'Туршилтын горим / Sandbox (test) mode',
				'type'        => 'checkbox',
				'label'       => 'Use the QPay sandbox (no real money). Turn OFF before going live.',
				'default'     => 'yes',
			),
			'client_id'     => array(
				'title'   => 'Client ID (username)',
				'type'    => 'text',
				'default' => '',
			),
			'client_secret' => array(
				'title'   => 'Client secret (password)',
				'type'    => 'password',
				'default' => '',
			),
			'invoice_code'  => array(
				'title'   => 'Invoice code',
				'type'    => 'text',
				'default' => '',
			),
			'debug'         => array(
				'title'       => 'Дэлгэрэнгүй лог / Debug log',
				'type'        => 'checkbox',
				'label'       => 'Write extra detail to WooCommerce > Status > Logs (mn-qpay). Errors are always logged.',
				'default'     => 'no',
			),
		);
	}

	private function api() {
		return new MN_QPay_API(
			$this->get_option( 'client_id' ),
			$this->get_option( 'client_secret' ),
			'yes' === $this->get_option( 'sandbox' )
		);
	}

	/** Only offer QPay when the shop currency is MNT and credentials are filled in. */
	public function is_available() {
		if ( 'MNT' !== get_woocommerce_currency() ) {
			return false;
		}
		if ( '' === $this->get_option( 'client_id' ) || '' === $this->get_option( 'client_secret' ) || '' === $this->get_option( 'invoice_code' ) ) {
			return false;
		}
		return parent::is_available();
	}

	/* ------------------------------------------------------------------ */
	/*  Checkout                                                          */
	/* ------------------------------------------------------------------ */

	public function process_payment( $order_id ) {
		$order = wc_get_order( $order_id );
		if ( ! $order ) {
			return array( 'result' => 'failure' );
		}

		try {
			$this->get_or_create_invoice( $order );
		} catch ( Exception $e ) {
			MN_QPay_Log::error( 'Could not create invoice', array( 'order' => $order_id, 'error' => $e->getMessage() ) );
			$order->add_order_note( 'QPay нэхэмжлэх үүсгэж чадсангүй: ' . $e->getMessage() );
			wc_add_notice( 'Төлбөрийн систем түр ажиллахгүй байна. Хэдэн минутын дараа дахин оролдох эсвэл бидэнтэй утсаар холбогдоно уу.', 'error' );
			return array( 'result' => 'failure' );
		}

		// Order stays "Pending payment" until QPay confirms. WooCommerce's
		// "Hold stock" setting cancels it automatically if never paid.
		if ( WC()->cart ) {
			WC()->cart->empty_cart();
		}

		return array(
			'result'   => 'success',
			'redirect' => $this->get_return_url( $order ),
		);
	}

	/**
	 * @throws Exception
	 */
	private function get_or_create_invoice( WC_Order $order ) {
		$amount   = (int) round( (float) $order->get_total() );
		$existing = $order->get_meta( '_mn_qpay_invoice_id' );
		$created  = (int) $order->get_meta( '_mn_qpay_created' );

		if ( $existing && (int) $order->get_meta( '_mn_qpay_amount' ) === $amount && ( time() - $created ) < self::INVOICE_REUSE_SECONDS ) {
			MN_QPay_Log::debug( 'Reusing invoice', array( 'order' => $order->get_id(), 'invoice' => $existing ) );
			return $existing;
		}

		if ( $amount <= 0 ) {
			throw new Exception( 'Order total must be above 0' );
		}

		$callback_url = add_query_arg(
			array(
				'wc-api'   => 'mn_qpay_callback',
				'order_id' => $order->get_id(),
				'token'    => $this->callback_token( $order ),
			),
			home_url( '/' )
		);

		$response = $this->api()->create_invoice(
			array(
				'invoice_code'          => $this->get_option( 'invoice_code' ),
				'sender_invoice_no'     => $order->get_id() . '-' . time(), // unique per attempt
				'invoice_receiver_code' => 'terminal',
				'invoice_description'   => 'Захиалга #' . $order->get_order_number(),
				'amount'                => $amount,
				'callback_url'          => $callback_url,
			)
		);

		if ( empty( $response['invoice_id'] ) ) {
			MN_QPay_Log::error( 'Invoice response without invoice_id', array( 'order' => $order->get_id() ) );
			throw new Exception( 'QPay did not return an invoice number' );
		}

		// An older unpaid invoice (e.g. total changed) is cancelled so it cannot be paid by mistake.
		if ( $existing ) {
			try {
				$this->api()->cancel_invoice( $existing );
			} catch ( Exception $e ) {
				MN_QPay_Log::warning( 'Could not cancel old invoice', array( 'invoice' => $existing ) );
			}
		}

		$order->update_meta_data( '_mn_qpay_invoice_id', sanitize_text_field( $response['invoice_id'] ) );
		$order->update_meta_data( '_mn_qpay_amount', $amount );
		$order->update_meta_data( '_mn_qpay_created', time() );
		$order->update_meta_data( '_mn_qpay_qr_image', isset( $response['qr_image'] ) ? (string) $response['qr_image'] : '' );
		$order->update_meta_data( '_mn_qpay_qr_text', isset( $response['qr_text'] ) ? (string) $response['qr_text'] : '' );
		$order->update_meta_data( '_mn_qpay_short_url', isset( $response['qPay_shortUrl'] ) ? esc_url_raw( $response['qPay_shortUrl'] ) : '' );
		$order->update_meta_data( '_mn_qpay_urls', isset( $response['urls'] ) && is_array( $response['urls'] ) ? wp_json_encode( $response['urls'] ) : '[]' );
		$order->set_transaction_id( '' );
		$order->save();

		$order->add_order_note( 'QPay нэхэмжлэх үүсгэлээ. Дүн: ' . number_format( $amount ) . '₮. Invoice: ' . $response['invoice_id'] );
		MN_QPay_Log::info( 'Invoice created', array( 'order' => $order->get_id(), 'invoice' => $response['invoice_id'], 'amount' => $amount ) );

		return $response['invoice_id'];
	}

	private function callback_token( WC_Order $order ) {
		return substr( hash_hmac( 'sha256', $order->get_id() . '|' . $order->get_order_key(), wp_salt( 'auth' ) ), 0, 32 );
	}

	/* ------------------------------------------------------------------ */
	/*  Payment verification – the ONLY place an order becomes "paid"     */
	/* ------------------------------------------------------------------ */

	/**
	 * Ask QPay whether the order's invoice is paid, and complete the order if so.
	 *
	 * @return string One of: paid, already_paid, not_paid, underpaid, no_invoice, wrong_method, busy.
	 * @throws Exception When QPay cannot be reached (caller decides what to do).
	 */
	public function verify_and_complete( WC_Order $order, $source ) {
		if ( $order->get_payment_method() !== $this->id ) {
			return 'wrong_method';
		}
		if ( $order->is_paid() ) {
			return 'already_paid';
		}
		$invoice_id = $order->get_meta( '_mn_qpay_invoice_id' );
		if ( ! $invoice_id ) {
			return 'no_invoice';
		}

		$result = $this->api()->check_payment( $invoice_id );

		$paid_total = 0.0;
		$payment_id = '';
		$rows       = ( isset( $result['rows'] ) && is_array( $result['rows'] ) ) ? $result['rows'] : array();
		foreach ( $rows as $row ) {
			if ( isset( $row['payment_status'] ) && 'PAID' === strtoupper( (string) $row['payment_status'] ) ) {
				$paid_total += isset( $row['payment_amount'] ) ? (float) $row['payment_amount'] : 0;
				$payment_id  = isset( $row['payment_id'] ) ? (string) $row['payment_id'] : $payment_id;
			}
		}

		MN_QPay_Log::debug( 'Payment check', array( 'order' => $order->get_id(), 'source' => $source, 'paid_total' => $paid_total, 'rows' => count( $rows ) ) );

		if ( $paid_total <= 0 ) {
			return 'not_paid';
		}

		// Lock so a callback and a page check arriving together cannot both complete the order.
		$lock = 'mn_qpay_lock_' . $order->get_id();
		if ( ! add_option( $lock, time(), '', 'no' ) ) {
			if ( time() - (int) get_option( $lock ) < 60 ) {
				return 'busy';
			}
			update_option( $lock, time(), 'no' ); // stale lock from a crashed request
		}

		try {
			$order = wc_get_order( $order->get_id() ); // fresh copy
			if ( $order->is_paid() ) {
				return 'already_paid';
			}

			$expected = (int) round( (float) $order->get_total() );
			if ( $paid_total + 0.5 < $expected ) {
				if ( ! $order->has_status( 'on-hold' ) ) {
					$order->update_status( 'on-hold', sprintf( 'АНХААР: QPay-ээр дутуу төлөгдсөн. Төлсөн: %s₮, Захиалгын дүн: %s₮. Хэрэглэгчтэй холбогдоно уу.', number_format( $paid_total ), number_format( $expected ) ) );
				}
				MN_QPay_Log::error( 'Underpaid', array( 'order' => $order->get_id(), 'paid' => $paid_total, 'expected' => $expected ) );
				return 'underpaid';
			}

			$was_cancelled = $order->has_status( array( 'cancelled', 'failed' ) );

			$order->payment_complete( $payment_id );
			$order->add_order_note( sprintf( 'QPay төлбөр баталгаажлаа (%s). Дүн: %s₮. Гүйлгээний дугаар: %s', $source, number_format( $paid_total ), $payment_id ) );
			if ( $was_cancelled ) {
				$order->add_order_note( 'АНХААР: Энэ захиалга цуцлагдсаны дараа төлбөр орсон. Бараа үлдэгдэлтэй эсэхийг шалгана уу.' );
			}
			MN_QPay_Log::info( 'Order paid', array( 'order' => $order->get_id(), 'source' => $source, 'amount' => $paid_total, 'payment_id' => $payment_id ) );
			return 'paid';
		} finally {
			delete_option( $lock );
		}
	}

	/* ------------------------------------------------------------------ */
	/*  Endpoints                                                         */
	/* ------------------------------------------------------------------ */

	/** QPay calls this URL after a payment. We treat it only as a hint to check. */
	public function handle_callback() {
		// phpcs:disable WordPress.Security.NonceVerification -- external server-to-server call, protected by HMAC token.
		$order_id = isset( $_REQUEST['order_id'] ) ? absint( $_REQUEST['order_id'] ) : 0;
		$token    = isset( $_REQUEST['token'] ) ? sanitize_text_field( wp_unslash( $_REQUEST['token'] ) ) : '';
		// phpcs:enable

		$order = $order_id ? wc_get_order( $order_id ) : false;
		if ( ! $order || ! hash_equals( $this->callback_token( $order ), $token ) ) {
			MN_QPay_Log::warning( 'Callback rejected: unknown order or bad token', array( 'order' => $order_id ) );
			status_header( 403 );
			echo 'INVALID';
			exit;
		}

		MN_QPay_Log::debug( 'Callback received', array( 'order' => $order_id, 'body' => substr( (string) file_get_contents( 'php://input' ), 0, 500 ) ) );

		try {
			$result = $this->verify_and_complete( $order, 'callback' );
			MN_QPay_Log::info( 'Callback processed', array( 'order' => $order_id, 'result' => $result ) );
		} catch ( Exception $e ) {
			// 500 tells QPay to try again; the 5-minute background check is a second safety net.
			MN_QPay_Log::error( 'Callback verification failed', array( 'order' => $order_id, 'error' => $e->getMessage() ) );
			status_header( 500 );
			echo 'ERROR';
			exit;
		}

		status_header( 200 );
		echo 'SUCCESS';
		exit;
	}

	/** The customer's browser asks "is it paid yet?" every few seconds. */
	public function handle_status_request() {
		// phpcs:disable WordPress.Security.NonceVerification
		$order_id = isset( $_GET['order_id'] ) ? absint( $_GET['order_id'] ) : 0;
		$key      = isset( $_GET['key'] ) ? wc_clean( wp_unslash( $_GET['key'] ) ) : '';
		// phpcs:enable

		$order = $order_id ? wc_get_order( $order_id ) : false;
		if ( ! $order || ! hash_equals( $order->get_order_key(), $key ) ) {
			wp_send_json( array( 'paid' => false ), 403 );
		}

		if ( $order->is_paid() ) {
			wp_send_json( array( 'paid' => true ) );
		}

		// Ask QPay at most once every 5 seconds per order.
		$throttle = 'mn_qpay_poll_' . $order_id;
		if ( ! get_transient( $throttle ) ) {
			set_transient( $throttle, 1, 5 );
			try {
				$this->verify_and_complete( $order, 'customer page' );
			} catch ( Exception $e ) {
				MN_QPay_Log::warning( 'Status check failed', array( 'order' => $order_id, 'error' => $e->getMessage() ) );
			}
		}

		$order = wc_get_order( $order_id );
		wp_send_json( array( 'paid' => $order->is_paid() ) );
	}

	/** Runs every 5 minutes: catches payments whose callback never arrived. */
	public function reconcile_recent_orders() {
		$orders = wc_get_orders(
			array(
				'payment_method' => $this->id,
				'status'         => array( 'pending', 'failed', 'cancelled' ),
				'date_created'   => '>' . ( time() - 2 * DAY_IN_SECONDS ),
				'limit'          => 50,
			)
		);

		foreach ( $orders as $order ) {
			if ( ! $order->get_meta( '_mn_qpay_invoice_id' ) ) {
				continue;
			}
			try {
				$result = $this->verify_and_complete( $order, 'background check' );
				if ( 'paid' === $result ) {
					MN_QPay_Log::warning( 'Payment found by background check (callback missed?)', array( 'order' => $order->get_id() ) );
				}
			} catch ( Exception $e ) {
				MN_QPay_Log::error( 'Background check failed', array( 'order' => $order->get_id(), 'error' => $e->getMessage() ) );
			}
		}
	}

	/* ------------------------------------------------------------------ */
	/*  Thank-you page: QR code + bank buttons                            */
	/* ------------------------------------------------------------------ */

	public function render_payment_box( $order_id ) {
		$order = wc_get_order( $order_id );
		if ( ! $order || $order->get_payment_method() !== $this->id ) {
			return;
		}

		if ( $order->is_paid() ) {
			echo '<div class="mn-qpay-box mn-qpay-paid"><p><strong>Төлбөр амжилттай төлөгдлөө. Баярлалаа!</strong></p></div>';
			return;
		}

		if ( $order->has_status( array( 'cancelled', 'failed' ) ) ) {
			echo '<div class="mn-qpay-box"><p>Энэ захиалгын төлбөрийн хугацаа дууссан. Дахин захиалах эсвэл бидэнтэй холбогдоно уу.</p></div>';
			return;
		}

		$qr_image = (string) $order->get_meta( '_mn_qpay_qr_image' );
		$short    = (string) $order->get_meta( '_mn_qpay_short_url' );
		$urls     = json_decode( (string) $order->get_meta( '_mn_qpay_urls' ), true );
		$urls     = is_array( $urls ) ? $urls : array();
		$amount   = (int) $order->get_meta( '_mn_qpay_amount' );

		$status_url = add_query_arg(
			array(
				'wc-api'   => 'mn_qpay_status',
				'order_id' => $order->get_id(),
				'key'      => $order->get_order_key(),
			),
			home_url( '/' )
		);
		?>
		<div class="mn-qpay-box" id="mn-qpay-box" style="border:1px solid #ddd;border-radius:8px;padding:20px;margin:20px 0;text-align:center;max-width:480px;">
			<h2 style="margin-top:0;">Төлбөр төлөх</h2>
			<p>Төлөх дүн: <strong><?php echo esc_html( number_format( $amount ) ); ?>₮</strong></p>
			<p>Банкны аппликейшнээрээ доорх QR кодыг уншуулна уу.</p>

			<?php if ( $qr_image && preg_match( '/^[A-Za-z0-9+\/=]+$/', $qr_image ) ) : ?>
				<img src="data:image/png;base64,<?php echo esc_attr( $qr_image ); ?>" alt="QPay QR" width="240" height="240" style="max-width:240px;height:auto;margin:0 auto;display:block;" />
			<?php endif; ?>

			<?php if ( $urls ) : ?>
				<p style="margin-top:16px;">Утсаараа үзэж байгаа бол банкаа сонгоно уу:</p>
				<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;">
				<?php
				foreach ( $urls as $bank ) {
					$link = isset( $bank['link'] ) ? (string) $bank['link'] : '';
					$name = isset( $bank['name'] ) ? (string) $bank['name'] : '';
					$logo = isset( $bank['logo'] ) ? (string) $bank['logo'] : '';
					$safe = $this->safe_app_link( $link );
					if ( ! $safe ) {
						continue;
					}
					echo '<a href="' . $safe . '" style="display:inline-flex;flex-direction:column;align-items:center;width:72px;font-size:11px;text-decoration:none;">';
					if ( $logo ) {
						echo '<img src="' . esc_url( $logo ) . '" alt="" width="48" height="48" style="border-radius:10px;" />';
					}
					echo esc_html( $name ) . '</a>';
				}
				?>
				</div>
			<?php elseif ( $short ) : ?>
				<p><a href="<?php echo esc_url( $short ); ?>">QPay-ээр төлөх</a></p>
			<?php endif; ?>

			<p id="mn-qpay-status" style="margin-top:16px;color:#555;">Төлбөрийг автоматаар шалгаж байна…</p>
			<button type="button" id="mn-qpay-check" class="button">Төлбөр төлсөн бол энд дарна уу</button>
		</div>
		<script>
		( function () {
			var url = <?php echo wp_json_encode( esc_url_raw( $status_url ) ); ?>;
			var statusEl = document.getElementById( 'mn-qpay-status' );
			var tries = 0;
			function check() {
				tries++;
				fetch( url, { credentials: 'same-origin' } )
					.then( function ( r ) { return r.json(); } )
					.then( function ( d ) {
						if ( d && d.paid ) {
							statusEl.textContent = 'Төлбөр амжилттай! Хуудас шинэчлэгдэж байна…';
							window.location.reload();
						}
					} )
					.catch( function () {} );
			}
			var timer = setInterval( function () {
				if ( tries > 180 ) { // ~15 minutes
					clearInterval( timer );
					statusEl.textContent = 'Автомат шалгалт зогслоо. Төлбөр төлсөн бол доорх товчийг дарна уу.';
					return;
				}
				check();
			}, 5000 );
			document.getElementById( 'mn-qpay-check' ).addEventListener( 'click', check );
		} )();
		</script>
		<?php
	}

	/**
	 * Bank deep links use custom schemes (e.g. "khanbank://..."), which esc_url() would strip.
	 * Allow any simple scheme except dangerous ones.
	 */
	private function safe_app_link( $link ) {
		$scheme = strtolower( (string) wp_parse_url( $link, PHP_URL_SCHEME ) );
		if ( ! $scheme || ! preg_match( '/^[a-z][a-z0-9+.\-]*$/', $scheme ) || in_array( $scheme, array( 'javascript', 'data', 'vbscript', 'file' ), true ) ) {
			return '';
		}
		return esc_url( $link, array( $scheme, 'https', 'http' ) );
	}
}
