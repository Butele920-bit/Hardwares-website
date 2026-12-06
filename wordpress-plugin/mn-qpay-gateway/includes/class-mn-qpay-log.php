<?php
/**
 * Small logging helper.
 * Logs appear in: WooCommerce > Status > Logs, file/source "mn-qpay".
 * Rule: never log secrets, tokens, phone numbers, e-mails or addresses.
 */

defined( 'ABSPATH' ) || exit;

class MN_QPay_Log {

	/** @var bool Write "debug" level lines too (turn on in gateway settings while testing). */
	public static $debug = false;

	public static function error( $message, array $context = array() ) {
		self::write( 'error', $message, $context );
	}

	public static function warning( $message, array $context = array() ) {
		self::write( 'warning', $message, $context );
	}

	public static function info( $message, array $context = array() ) {
		self::write( 'info', $message, $context );
	}

	public static function debug( $message, array $context = array() ) {
		if ( self::$debug ) {
			self::write( 'debug', $message, $context );
		}
	}

	private static function write( $level, $message, array $context ) {
		if ( ! function_exists( 'wc_get_logger' ) ) {
			return;
		}
		if ( $context ) {
			$message .= ' ' . wp_json_encode( $context, JSON_UNESCAPED_UNICODE );
		}
		wc_get_logger()->log( $level, $message, array( 'source' => 'mn-qpay' ) );
	}
}
