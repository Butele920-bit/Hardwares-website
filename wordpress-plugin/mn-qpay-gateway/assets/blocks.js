/* Registers QPay as a payment option in the block-based checkout. No build step needed. */
( function () {
	var settings = window.wc.wcSettings.getSetting( 'mn_qpay_data', {} );
	var el = window.wp.element.createElement;
	var decode = window.wp.htmlEntities.decodeEntities;
	var title = decode( settings.title || 'QPay' );

	function Content() {
		return el( 'div', null, decode( settings.description || '' ) );
	}

	window.wc.wcBlocksRegistry.registerPaymentMethod( {
		name: 'mn_qpay',
		label: el( 'span', null, title ),
		content: el( Content ),
		edit: el( Content ),
		canMakePayment: function () { return true; },
		ariaLabel: title,
		supports: { features: settings.supports || [ 'products' ] }
	} );
} )();
