# 3. QPay integration: reliable payments with error handling

## How a payment works

```
Customer clicks "Захиалах" (place order)
   └─► Site asks QPay to create an invoice for the exact order total (₮, whole number)
         └─► Customer sees a QR code + bank app buttons (on a phone)
               └─► Customer pays in any bank app
                     ├─► (a) QPay calls our callback URL
                     ├─► (b) The customer's page asks "paid yet?" every 5 s
                     └─► (c) A background job re-checks unpaid orders every 5 min
                            └─► In ALL cases, the site asks QPay's API directly:
                                "Is invoice X paid, and how much?"
                                  ├─ Paid in full  → order "Processing", stock reduced, e-mails sent
                                  ├─ Paid partly   → order "On hold" + warning note for the family
                                  └─ Not paid      → nothing changes
```

### Why this is safe

| Risk | How the plugin handles it |
|---|---|
| A fake "payment succeeded" message sent to our callback URL | The callback is never trusted. It only triggers a check with QPay's API using our secret credentials. The callback URL also carries a secret HMAC token, so random requests are rejected (logged as `Callback rejected`). |
| The customer pays less than the order total | The paid amount is compared with the order total. A short payment puts the order **On hold** with a Mongolian note. |
| The callback never arrives (server down, network issue) | The customer's page checks every 5 s, and a background check runs every 5 min for 2 days |
| The same payment is recorded twice (callback and page check at the same moment) | A per-order lock, plus an "already paid?" check |
| The customer pays after the order was auto-cancelled | Still detected. The order becomes paid with a note: "цуцлагдсаны дараа төлбөр орсон, check stock". |
| The QPay token expires | Renewed automatically on a 401 response |
| A QPay server error or timeout | Read-only checks retry once. Invoice creation is **not** retried, to avoid duplicates. The customer sees a friendly Mongolian error and can try again. |
| Secrets leaking into logs | Logs contain only order numbers, invoice IDs, amounts and statuses. They never contain passwords, tokens, phone numbers or e-mails. |
| Malicious bank-link buttons | Bank deep links are filtered: `javascript:`, `data:` and similar are blocked |
| The order total changes after the invoice was made | A new invoice is created and the old one is cancelled at QPay |

## Installation

1. On your computer, compress the folder `wordpress-plugin/mn-qpay-gateway` into `mn-qpay-gateway.zip`.
2. In WordPress, go to **Plugins → Add New → Upload Plugin**, choose the zip, then click **Install** and **Activate**.
3. Go to **WooCommerce → Settings → Payments → QPay → Manage** and fill in:
   - Enable: ✔
   - Sandbox: ✔ (for testing)
   - Client ID / Client secret / Invoice code: the **sandbox** values from QPay
   - Debug log: ✔ (while testing)
4. Save. QPay only appears at checkout when the currency is **MNT** and all three credentials are filled in.

## Sandbox testing (do every item)

1. Place an order and choose QPay. A QR code appears on the "Order received" page.
2. Pay in QPay's sandbox, as their documentation describes. Within a few seconds the page should reload and show "Төлбөр амжилттай". The order should be **Processing**, with the note "QPay төлбөр баталгаажлаа (callback)" or "(customer page)".
3. Close the page **before** paying, then pay. Within 5 minutes the order should become paid through "background check".
4. In the admin, open an unpaid QPay order and choose **Order actions → "QPay төлбөр шалгах"**. A note with the result should appear.
5. Enter a wrong Client secret. The checkout should show the friendly error, and the log should show `Token request refused`.
6. Go to **WooCommerce → Status → Logs**, choose the `mn-qpay` log and read through it.

### Go live

1. Replace the credentials with the **live** ones and **untick Sandbox**.
2. Run 3 real small payments from different banks, then refund them through the QPay merchant portal.
3. **Untick Debug log.** Errors are still logged.

## Background check reliability (recommended)

WordPress runs scheduled jobs only when someone visits the site. At night that can delay the 5-minute check. Ask your host to add a **real cron job** every 5 minutes:

```
*/5 * * * * wget -q -O - https://YOURDOMAIN.mn/wp-cron.php?doing_wp_cron >/dev/null 2>&1
```

Then add `define( 'DISABLE_WP_CRON', true );` to `wp-config.php`. The host's support team can do both in 5 minutes.

## Refunds

QPay refunds are done in the **QPay merchant portal or app**. Then, in WooCommerce, open the order and click **Refund**, enter the amount and choose **"Refund manually"**. This records the refund and can return the items to stock.

## Things to confirm with QPay when you sign the contract

The plugin follows QPay's public **v2 merchant API**: `auth/token`, `invoice`, `payment/check` and `DELETE invoice`. Ask QPay to confirm:

1. The current base URLs (live: `https://merchant.qpay.mn/v2`, sandbox: `https://merchant-sandbox.qpay.mn/v2`)
2. That `payment/check` returns `rows[].payment_status = "PAID"` and `rows[].payment_amount`
3. Whether the callback is sent as GET or POST. The plugin accepts both.
4. Whether `invoice_receiver_code: "terminal"` is correct for your account
5. Whether they need your server's IP address whitelisted

If any field name differs, a developer changes it in one place: `includes/class-mn-qpay-api.php` or `verify_and_complete()` in `includes/class-mn-qpay-gateway.php`.

## Fallback plan

If the plugin ever stops working after a big WooCommerce update and no developer is available:
1. Keep the shop open. Temporarily enable WooCommerce's built-in **"Direct bank transfer"** payment method with your bank account details and the instruction "Гүйлгээний утга дээр захиалгын дугаараа бичнэ үү" (write your order number in the transfer description).
2. Mark those orders paid by hand after checking the bank statement.
