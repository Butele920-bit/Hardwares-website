<?php
/**
 * Minimal QPay Merchant API v2 client.
 *
 * Endpoints used (confirm against the documentation QPay gives you with your contract):
 *   POST   /v2/auth/token      Basic auth (client_id:client_secret) -> access_token
 *   POST   /v2/invoice         create an invoice (QR code + bank app links)
 *   POST   /v2/payment/check   ask whether an invoice has been paid
 *   DELETE /v2/invoice/{id}    cancel an unpaid invoice
 */

defined( 'ABSPATH' ) || exit;

class MN_QPay_API {

	const URL_LIVE    = 'https://merchant.qpay.mn/v2';
	const URL_SANDBOX = 'https://merchant-sandbox.qpay.mn/v2';

	/** Access tokens are cached this long (seconds); refreshed automatically on 401. */
	const TOKEN_CACHE_SECONDS = 1800;

	private $client_id;
	private $client_secret;
	private $sandbox;

	public function __construct( $client_id, $client_secret, $sandbox ) {
		$this->client_id     = (string) $client_id;
		$this->client_secret = (string) $client_secret;
		$this->sandbox       = (bool) $sandbox;
	}

	private function base_url() {
		return $this->sandbox ? self::URL_SANDBOX : self::URL_LIVE;
	}

	private function token_cache_key() {
		return 'mn_qpay_token_' . md5( $this->client_id . ( $this->sandbox ? '|sandbox' : '|live' ) );
	}

	/**
	 * @throws Exception When QPay refuses the credentials or cannot be reached.
	 */
	private function get_token( $force_new = false ) {
		$key = $this->token_cache_key();
		if ( ! $force_new ) {
			$cached = get_transient( $key );
			if ( $cached ) {
				return $cached;
			}
		}

		$response = wp_remote_post(
			$this->base_url() . '/auth/token',
			array(
				'timeout' => 20,
				'headers' => array(
					'Authorization' => 'Basic ' . base64_encode( $this->client_id . ':' . $this->client_secret ),
				),
			)
		);

		if ( is_wp_error( $response ) ) {
			MN_QPay_Log::error( 'Token request failed (network)', array( 'error' => $response->get_error_message() ) );
			throw new Exception( 'QPay unreachable: ' . $response->get_error_message() );
		}

		$code = wp_remote_retrieve_response_code( $response );
		$data = json_decode( wp_remote_retrieve_body( $response ), true );

		if ( 200 !== $code || empty( $data['access_token'] ) ) {
			// Do not log the body: it may echo credentials on some errors.
			MN_QPay_Log::error( 'Token request refused – check Client ID / Client secret / sandbox setting', array( 'http' => $code ) );
			throw new Exception( 'QPay login failed (HTTP ' . $code . ')' );
		}

		set_transient( $key, $data['access_token'], self::TOKEN_CACHE_SECONDS );
		return $data['access_token'];
	}

	/**
	 * Send one API request.
	 *
	 * @param string     $method      HTTP method.
	 * @param string     $path        Path after /v2.
	 * @param array|null $body        JSON body.
	 * @param bool       $safe_retry  Retry once on network errors. Only for read-only calls.
	 * @return array Decoded JSON.
	 * @throws Exception On any failure.
	 */
	private function request( $method, $path, $body = null, $safe_retry = false ) {
		$attempts = $safe_retry ? 2 : 1;
		$renewed  = false;

		for ( $i = 1; $i <= $attempts; $i++ ) {
			$args = array(
				'method'  => $method,
				'timeout' => 30,
				'headers' => array(
					'Authorization' => 'Bearer ' . $this->get_token( $renewed ),
					'Content-Type'  => 'application/json',
				),
			);
			if ( null !== $body ) {
				$args['body'] = wp_json_encode( $body );
			}

			$response = wp_remote_request( $this->base_url() . $path, $args );

			if ( is_wp_error( $response ) ) {
				MN_QPay_Log::warning( 'Network error', array( 'path' => $path, 'attempt' => $i, 'error' => $response->get_error_message() ) );
				if ( $i < $attempts ) {
					sleep( 2 );
					continue;
				}
				throw new Exception( 'QPay network error: ' . $response->get_error_message() );
			}

			$code = (int) wp_remote_retrieve_response_code( $response );
			$raw  = wp_remote_retrieve_body( $response );

			// Expired token: get a new one and try exactly once more.
			if ( 401 === $code && ! $renewed ) {
				MN_QPay_Log::info( 'Token expired, renewing', array( 'path' => $path ) );
				delete_transient( $this->token_cache_key() );
				$renewed  = true;
				$attempts = max( $attempts, $i + 1 );
				continue;
			}

			if ( $code >= 500 && $i < $attempts ) {
				MN_QPay_Log::warning( 'QPay server error, retrying', array( 'path' => $path, 'http' => $code ) );
				sleep( 2 );
				continue;
			}

			if ( $code < 200 || $code >= 300 ) {
				MN_QPay_Log::error( 'QPay returned an error', array( 'path' => $path, 'http' => $code, 'body' => substr( (string) $raw, 0, 500 ) ) );
				throw new Exception( 'QPay error HTTP ' . $code );
			}

			if ( '' === trim( (string) $raw ) ) {
				return array(); // e.g. DELETE may return an empty body.
			}

			$data = json_decode( $raw, true );
			if ( ! is_array( $data ) ) {
				MN_QPay_Log::error( 'QPay returned invalid JSON', array( 'path' => $path, 'body' => substr( (string) $raw, 0, 300 ) ) );
				throw new Exception( 'QPay invalid response' );
			}
			return $data;
		}

		throw new Exception( 'QPay request failed' );
	}

	public function create_invoice( array $invoice ) {
		// Not retried automatically: a retry could create a second invoice.
		return $this->request( 'POST', '/invoice', $invoice, false );
	}

	public function check_payment( $invoice_id ) {
		return $this->request(
			'POST',
			'/payment/check',
			array(
				'object_type' => 'INVOICE',
				'object_id'   => (string) $invoice_id,
				'offset'      => array(
					'page_number' => 1,
					'page_limit'  => 100,
				),
			),
			true
		);
	}

	public function cancel_invoice( $invoice_id ) {
		return $this->request( 'DELETE', '/invoice/' . rawurlencode( (string) $invoice_id ), null, true );
	}
}
