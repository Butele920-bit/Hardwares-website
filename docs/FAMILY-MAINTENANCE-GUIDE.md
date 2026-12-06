# Family Maintenance Guide

*Print this guide and keep it near the computer. You do not need any technical knowledge.*

**Admin login:** `https://YOURDOMAIN.mn/wp-admin`
**Phone app:** "WooCommerce" (log in with the same account). It alerts you to new orders.
**Help:** host support: ________ · developer: ________ · QPay merchant support: ________

---

## 1. Daily (5–10 minutes)

1. Open **WooCommerce → Orders** (or the phone app).
2. New paid orders show as **Processing (Боловсруулж буй)**. Get the items ready for the customer to collect.
3. Reply to any customer messages on Facebook or by phone.

## 2. What the order statuses mean

| Status | Meaning | What you do |
|---|---|---|
| **Pending payment** (Төлбөр хүлээгдэж буй) | The customer has not paid yet | Nothing. It is cancelled automatically after 1 hour if unpaid. |
| **Processing** (Боловсруулж буй) | **Paid** and confirmed by QPay. The customer already got an e-mail with the pickup address. | Prepare the items. Keep them ready, labelled with the order number. |
| **On hold** (Түр хүлээлгэсэн) | Needs a person to look at it, e.g. the customer paid **less** than the total | Read the order note. Call the customer. |
| **Completed** (Дууссан) | The customer has collected the items | Set this yourself when they collect |
| **Cancelled** (Цуцлагдсан) | Not paid in time, or cancelled by you | Nothing. The stock was returned automatically. |
| **Refunded** (Буцаан олгосон) | Money returned | — |

> QPay orders become "Processing" **by themselves**. **Never** set a QPay order to Processing by hand unless you have seen the money in the QPay merchant app.

## 3. Processing an order, step by step

1. **WooCommerce → Orders** → click the order.
2. Check: products, quantity and the customer's **name and phone number**.
3. Prepare the items. Put a paper with the **order number** and the customer's name on them.
4. If needed, issue the **e-barimt** and write its number in **"Add note"** on the right side.
5. **When the customer arrives:**
   - Ask for the **order number** (it is in their e-mail) or their phone number.
   - In the admin, search the orders for that number or phone, and check that the order says **Processing**. That means it is paid.
   - Hand over the items.
6. Change **Status** to **Completed** and click **Update**.

> **Never hand over items for an order that says "Pending payment".** That means it is not paid. Use the "QPay төлбөр шалгах" button below first.

### "The customer says they paid, but the order still says Pending payment"
1. Open the order. On the right, under **Order actions**, choose **"QPay төлбөр шалгах"**, then click the **›** button.
2. Read the new order note:
   - `paid`: done. The order is now Processing.
   - `not_paid`: QPay has not received the money. Ask the customer for a screenshot and check the QPay merchant app.
   - error: wait 10 minutes and try again. If it keeps failing, call the developer.

### Cancelling or refunding
1. Return the money in the **QPay merchant portal/app**.
2. In the order, click **Refund**, enter the amount, tick **"Restock refunded items"** and click **"Refund … manually"**.

## 4. Adding a new product

1. **Products → Add New**.
2. **Name** (Mongolian, the way customers search): e.g. `Ган алх 500гр`.
3. **Big text box:** a full description. Cover the material, size, use and warranty, and why the quality is good.
4. **Product data** box (below):
   - **Regular price**: numbers only, no ₮, no commas: `25000`
   - **Sale price**: only if it is discounted
   - **Inventory** tab: **SKU** (your code, e.g. `ALKH-500`), tick **Manage stock**, enter the **Stock quantity**
   - **Attributes** tab: size, material, brand. These power the filters.
   - **Short description**: 2–3 key points
5. Right side:
   - **Product categories**: tick the right ones
   - **Product image**: the main photo (square, white background, at least 800×800 px)
   - **Product gallery**: more photos
6. **Yoast SEO** box: fill in the SEO title and meta description (see doc 04). Check that the **slug** (URL) is in Latin letters.
7. Click **Publish**. Then click **View product** and check it on your phone.

**Fastest method:** in the product list, hover over a similar product and click **Duplicate**. Then change the name, price, SKU and photos.

## 5. Changing a price

**One product:**
- Products → hover over the product → **Quick Edit** → change the **Price** → **Update**.

**Many products at once (e.g. a 10% price rise):**
1. **Products → Export** → Export. You get a CSV file.
2. Open it in Excel. Change only the **"Regular price"** column. Keep the **ID/SKU** columns.
3. Save as **CSV UTF-8** (important for Mongolian letters).
4. **Products → Import** → choose the file → tick **"Update existing products"** → Run.
5. Check 3 products on the website.
> Make an UpdraftPlus **Backup Now** before any big import.

**A sale for a period:**
- Edit the product → **Sale price** → click **Schedule** → pick the start and end dates. It switches on and off by itself.
- Or create a code: **Marketing → Coupons → Add coupon** (e.g. `OVOL10` = 10% off, with a usage limit and an expiry date).

## 6. Updating stock

- **One product:** Products → **Quick Edit** → **Stock qty** → Update.
- **After a new production batch:** use the Export/Import method above with the **"Stock"** column.
- Stock goes down **automatically** when an order is paid. It goes back up when an order is cancelled or refunded with "restock".
- You get a **low-stock e-mail** when stock reaches 5.
- Products with stock 0 show "Дууссан" (sold out) and cannot be bought.

## 7. Changing website text and photos

- **A page** (About us, Pickup & payment, Contact): **Pages** → click the page → click the text and type → **Update**.
- **The home page banner photo:** Pages → Нүүр → click the image → **Replace**.
- **Pickup hours or address:** WooCommerce → Settings → **Shipping** → Local pickup → edit the location. Also update the Contact page and the "Processing order" e-mail (WooCommerce → Settings → Emails).
- **Phone number or address in the footer:** Appearance → Customize → Footer (Astra) → edit the text.
- **Any small website text in the wrong language** (buttons, checkout words): Loco Translate → Plugins/Themes → WooCommerce → Mongolian → search for the word → type the new text → **Save**.

**Do not:** use "Theme File Editor", install new themes, or install plugins without asking the Administrator.

## 8. Monthly "update day" (Administrator only, about 30 minutes)

1. **UpdraftPlus → Backup Now** (tick files and database). Wait until it finishes.
2. **Dashboard → Updates.**
3. If **WooCommerce**, **Astra** or **WordPress** has a *major* update (the first or second number changes, e.g. 9.**4** → 9.**5**, or 6.9 → **7**.0):
   - Wait until the release is about 2 weeks old.
   - Use the host's **staging** copy: update there first and test (below).
4. Update the live site.
5. **Test** (5 minutes):
   - Open the home page and a product page on your **phone**
   - Search for a product
   - Add to cart, go to checkout, choose QPay. Check that a QR code appears, then do not pay.
   - Open an order in the admin
6. If something is broken: **UpdraftPlus → Restore** (the backup from step 1), or call the host's support. Note what broke and tell the developer.

## 9. Every 3 months

- [ ] Ask the host to restore a backup to staging, to check that backups work
- [ ] Check that the UpdraftPlus backups are arriving in Google Drive
- [ ] Remove accounts of people who no longer help with the shop (Users)
- [ ] Look at **WooCommerce → Status → Logs → mn-qpay** for many "error" lines. If there are many, tell the developer.
- [ ] Review the best-selling and unsold products in **WooCommerce → Analytics**

## 10. Every year

- [ ] Renew the **domain** and **hosting** (set calendar reminders 1 month before; turn on auto-renew)
- [ ] Update the About page and photos
- [ ] Change the Administrator passwords

## 11. Golden rules

1. **Back up before any big change.**
2. **Never** install plugins or themes from unknown websites.
3. **Never** share passwords or the QPay secret in chat apps.
4. Each person has **their own login**.
5. If something looks wrong, **do not panic and do not click randomly**. Take a screenshot and call for help. Backups exist.
