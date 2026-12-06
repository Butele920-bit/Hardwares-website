# 5. e-barimt, extra languages, card payments and growth

All of these can be added later **without rebuilding the site**.

## e-barimt (electronic receipts)

Under Mongolian tax rules, sales to customers generally need an e-barimt (НӨАТ-ийн баримт). Customers also want one for their tax refund. **Confirm your exact obligations with your accountant**, because they depend on VAT registration and other rules.

Three options, from simplest to most automated:

| Stage | How | Effort |
|---|---|---|
| **A. Launch (recommended)** | Issue the e-barimt with the system the factory already uses (POS or accounting software) when you process each online order. Write the receipt number in an **order note**. Send the receipt (QR / lottery number) to the customer by e-mail or SMS, or hand it over when the customer collects the order. | No development |
| **B. Through QPay** | QPay offers an e-barimt service for merchants. Ask QPay whether it can issue the receipt automatically when the invoice is paid, for your account. If yes, a developer adds about one extra API call in `verify_and_complete()` after `payment_complete()`. | Small (about 1 day) |
| **C. Direct to the tax system** | Connect to the official PosAPI. Only worth it at high volume. | Medium |

**Prepare now (no code needed):**
- Every product needs an accurate price that **includes VAT** and an SKU.
- For business customers, add a sentence at checkout (in the Payment description or Order notes field): "Байгууллагаар баримт авах бол регистрийн дугаараа захиалгын тэмдэглэлд бичнэ үү." (If you need a receipt for an organisation, write its registration number in the order notes.) Later this can become a proper checkout field.

## Extra languages (English, Chinese)

- Launch in **Mongolian only**. That covers more than 95% of your customers and keeps maintenance simple.
- Later, install **TranslatePress**. You translate by clicking on the page itself, which is the easiest method for non-developers.
  - The free version allows **one** extra language (English).
  - English and Chinese together need the paid "Personal" plan.
- When you add a new product, its Mongolian version is live immediately. The translation can be added afterwards. Untranslated text simply shows in Mongolian.

## Card payments

Not needed at launch. QPay works with every Mongolian bank app. Add cards only if foreign or business customers ask for them:
1. First ask **QPay** whether card payment can be enabled on the same invoice. That would need no new plugin.
2. Otherwise, use your bank's e-commerce gateway (Golomt, Khan, TDB…). Only proceed if the bank provides a **maintained WooCommerce plugin**. Test it on staging.

## Ideas for winter income

All of these use built-in features:

1. **"Өвлийн бэлтгэл" (winter preparation) category**: snow shovels, ice tools, car tools, indoor repair kits. Feature it on the home page from October.
2. **Pre-orders for spring with an early discount.** Use a **Coupon** (Marketing → Coupons), for example 10% for orders before 1 March, and promote it on Facebook.
3. **Business (B2B) orders**: construction companies and repair shops plan their spring purchases in winter. Add a "Байгууллагын захиалга / үнийн санал авах" (business order / request a quote) page with a contact form and phone number.
4. **Gift sets** for Цагаан сар (Lunar New Year) and holidays: tool sets as products with a nice photo.
5. **Delivery as a winter service** (optional, later): offer delivery only for large orders in the slow months by adding a "Flat rate" method in WooCommerce → Shipping.
6. **Facebook for WooCommerce**: your products appear in the Facebook and Instagram shop. Mongolian customers live on Facebook.
7. Watch which products sell in winter (**WooCommerce → Analytics**) and adjust each year.

## Adding features later without rebuilding

- New pages and sections: the block editor
- New products or categories: no limit
- Delivery service, when you want it: WooCommerce → Shipping → add "Flat rate" or "Free shipping". The checkout then asks for an address automatically.
- Wholesale prices: the official WooCommerce or popular "B2B/wholesale" plugins, tested on staging
- Mobile app, marketplace or ERP connection: WooCommerce has a standard REST API, so any developer can connect to it without touching the site
