<?php
/**
 * Plugin Name:          MN QPay Gateway for WooCommerce
 * Description:          QPay (QR code via any Mongolian bank app) payments for WooCommerce. Every payment is verified directly with the QPay API before an order is marked paid.
 * Version:              1.0.0
 * Requires at least:    6.4
 * Requires PHP:         7.4
 * WC requires at least: 8.5
 * Text Domain:          mn-qpay
 * License:              GPLv2 or later
 *
 * HOW THIS PLUGIN STAYS SAFE (read this before changing anything):
 *  1. We NEVER trust the data QPay's callback sends us. A callback only means
 *     "please go and check". We then ask the QPay API ourselves (payment/check)
 *     whether the invoice is really paid, and for how much.
 *  2. The paid amount must be at least the order total, otherwise the order
 *     goes "On hold" for a human to look at.
 *  3. Three independent ways to detect a payment, so a lost callback never
 *     loses a sale: (a) QPay callback, (b) the customer's thank-you page
 *     checking every few seconds, (c) a background check every 5 minutes.
 *  4. A lock prevents the same payment being recorded twice.
 *  5. Everything is logged in WooCommerce > Status > Logs (source "mn-qpay"),
 *     without secrets or customer personal data.
 */

defined( 'ABSPATH' ) || exit;

define( 'MN_QPAY_VERSION', '1.0.0' );
define( 'MN_QPAY_FILE', __FILE__ );
define( 'MN_QPAY_DIR', plugin_dir_path( __FILE__ ) );

/* Tell WooCommerce we support the modern order storage (HPOS) and block checkout. */
add_action(
	'before_woocommerce_init',
	function () {
		if ( class_exists( \Automattic\WooCommerce\Utilities\FeaturesUtil::class ) ) {
			\Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility( 'custom_order_tables', MN_QPAY_FILE, true );
			\Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility( 'cart_checkout_blocks', MN_QPAY_FILE, true );
		}
	}
);

/* Load the gateway once WooCommerce is available. */
add_action(
	'plugins_loaded',
	function () {
		if ( ! class_exists( 'WC_Payment_Gateway' ) ) {
			add_action(
				'admin_notices',
				function () {
					echo '<div class="notice notice-error"><p>MN QPay Gateway: WooCommerce must be installed and active.</p></div>';
				}
			);
			return;
		}

		require_once MN_QPAY_DIR . 'includes/class-mn-qpay-log.php';
		require_once MN_QPAY_DIR . 'includes/class-mn-qpay-api.php';
		require_once MN_QPAY_DIR . 'includes/class-mn-qpay-gateway.php';

		add_filter(
			'woocommerce_payment_gateways',
			function ( $gateways ) {
				$gateways[] = 'MN_QPay_Gateway';
				return $gateways;
			}
		);
	},
	11
);

/* Block-based checkout support (the default checkout in new WooCommerce shops). */
add_action(
	'woocommerce_blocks_loaded',
	function () {
		if ( ! class_exists( \Automattic\WooCommerce\Blocks\Payments\Integrations\AbstractPaymentMethodType::class ) ) {
			return;
		}
		require_once MN_QPAY_DIR . 'includes/class-mn-qpay-blocks.php';
		add_action(
			'woocommerce_blocks_payment_method_type_registration',
			function ( $registry ) {
				$registry->register( new MN_QPay_Blocks() );
			}
		);
	}
);

/**
 * Returns the active gateway object, or null.
 *
 * @return MN_QPay_Gateway|null
 */
function mn_qpay_gateway() {
	if ( ! function_exists( 'WC' ) || ! class_exists( 'MN_QPay_Gateway' ) ) {
		return null;
	}
	$gateways = WC()->payment_gateways()->payment_gateways();
	return isset( $gateways['mn_qpay'] ) ? $gateways['mn_qpay'] : null;
}

/* Public endpoints:  /?wc-api=mn_qpay_callback  and  /?wc-api=mn_qpay_status */
add_action( 'woocommerce_api_mn_qpay_callback', function () {
	$gw = mn_qpay_gateway();
	if ( $gw ) {
		$gw->handle_callback();
	}
	status_header( 503 );
	exit;
} );

add_action( 'woocommerce_api_mn_qpay_status', function () {
	$gw = mn_qpay_gateway();
	if ( $gw ) {
		$gw->handle_status_request();
	}
	wp_send_json( array( 'paid' => false ), 503 );
} );

/* Show the QR code on the "Order received" page. */
add_action( 'woocommerce_thankyou_mn_qpay', function ( $order_id ) {
	$gw = mn_qpay_gateway();
	if ( $gw ) {
		$gw->render_payment_box( $order_id );
	}
} );

/* Admin button on each order: "Check QPay payment now". */
add_filter( 'woocommerce_order_actions', function ( $actions, $order = null ) {
	if ( ! $order instanceof WC_Order && isset( $GLOBALS['theorder'] ) ) {
		$order = $GLOBALS['theorder']; // older WooCommerce versions
	}
	if ( $order instanceof WC_Order && 'mn_qpay' === $order->get_payment_method() && ! $order->is_paid() ) {
		$actions['mn_qpay_check'] = 'QPay төлбөр шалгах / Check QPay payment now';
	}
	return $actions;
}, 10, 2 );

add_action( 'woocommerce_order_action_mn_qpay_check', function ( $order ) {
	$gw = mn_qpay_gateway();
	if ( ! $gw ) {
		return;
	}
	try {
		$result = $gw->verify_and_complete( $order, 'admin' );
		$order->add_order_note( 'QPay шалгалтын хариу / check result: ' . $result );
	} catch ( Exception $e ) {
		$order->add_order_note( 'QPay шалгах үед алдаа гарлаа / error: ' . $e->getMessage() );
	}
} );

/* Background safety net: every 5 minutes, re-check recent unpaid QPay orders. */
add_filter( 'cron_schedules', function ( $schedules ) {
	$schedules['mn_qpay_five_minutes'] = array(
		'interval' => 300,
		'display'  => 'Every 5 minutes (QPay)',
	);
	return $schedules;
} );

add_action( 'mn_qpay_reconcile', function () {
	$gw = mn_qpay_gateway();
	if ( $gw ) {
		$gw->reconcile_recent_orders();
	}
} );

register_activation_hook( __FILE__, function () {
	if ( ! wp_next_scheduled( 'mn_qpay_reconcile' ) ) {
		wp_schedule_event( time() + 300, 'mn_qpay_five_minutes', 'mn_qpay_reconcile' );
	}
} );

register_deactivation_hook( __FILE__, function () {
	wp_clear_scheduled_hook( 'mn_qpay_reconcile' );
} );
