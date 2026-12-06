# MN QPay Gateway for WooCommerce

The only custom code on the site. It is about 600 lines in total and has one job: take QPay payments safely.

**Install:** zip the `mn-qpay-gateway` folder, then in WordPress go to **Plugins → Add New → Upload Plugin**.
**Configure:** WooCommerce → Settings → Payments → QPay.

For the full guide (sandbox testing, error handling, go-live checklist), see `docs/03-qpay-integration.md`.

| File | Purpose |
|---|---|
| `mn-qpay-gateway.php` | Loads the plugin and registers the endpoints, the admin button and the 5-minute background check |
| `includes/class-mn-qpay-api.php` | Talks to the QPay API: token, create invoice, check payment, cancel invoice |
| `includes/class-mn-qpay-gateway.php` | Checkout, payment checks, callback handling and the QR page |
| `includes/class-mn-qpay-blocks.php`, `assets/blocks.js` | Show QPay in the block checkout |
| `includes/class-mn-qpay-log.php` | Writes logs to WooCommerce → Status → Logs (source `mn-qpay`) |
