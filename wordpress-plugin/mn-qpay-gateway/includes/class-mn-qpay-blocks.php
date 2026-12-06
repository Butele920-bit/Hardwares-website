<?php
/**
 * Makes QPay appear in WooCommerce's block-based checkout page.
 */

defined( 'ABSPATH' ) || exit;

use Automattic\WooCommerce\Blocks\Payments\Integrations\AbstractPaymentMethodType;

final class MN_QPay_Blocks extends AbstractPaymentMethodType {

	protected $name = 'mn_qpay';

	public function initialize() {
		$this->settings = get_option( 'woocommerce_mn_qpay_settings', array() );
	}

	public function is_active() {
		$gw = mn_qpay_gateway();
		return $gw ? $gw->is_available() : false;
	}

	public function get_payment_method_script_handles() {
		wp_register_script(
			'mn-qpay-blocks',
			plugins_url( 'assets/blocks.js', MN_QPAY_FILE ),
			array( 'wc-blocks-registry', 'wc-settings', 'wp-element', 'wp-html-entities' ),
			MN_QPAY_VERSION,
			true
		);
		return array( 'mn-qpay-blocks' );
	}

	public function get_payment_method_data() {
		return array(
			'title'       => isset( $this->settings['title'] ) ? $this->settings['title'] : 'QPay',
			'description' => isset( $this->settings['description'] ) ? $this->settings['description'] : '',
			'supports'    => array( 'products' ),
		);
	}
}
