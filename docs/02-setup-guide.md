# 2. Step-by-step setup guide

Do these steps in order. Allow about **2–3 weeks** for the whole setup. Most of that time is waiting for the QPay merchant contract and taking product photos.

---

## Phase 0: Start the paperwork now (it takes the longest)

1. **Apply for a QPay merchant account** (qpay.mn → merchant / business). Ask for **e-commerce API access** ("API холболт"). You will receive a **Client ID (username)**, a **Client secret (password)** and an **Invoice code**, plus sandbox (test) credentials and their current API documentation.
2. **Ask QPay about e-barimt**: can they issue e-barimt receipts automatically for your merchant account? (See `05-ebarimt-and-future.md`.)
3. **Register the `.mn` domain** through a Mongolian registrar (e.g. Datacom). Ideas for **Бахь Бат Барилгын Материал** (check which are free): `bakhbat.mn`, `bakhbat-material.mn`, `bakhbatmaterial.mn`. A short name is easier to say on the phone and to print on signs. Register it in the **company's name**, with a family e-mail address that will exist for years.

## Phase 1: Hosting and WordPress

1. Buy **managed WordPress hosting**. Requirements:
   - a data centre in Asia (Singapore, Tokyo or Hong Kong) for speed in Mongolia
   - automatic **daily backups** kept 14 days or more
   - a **staging** copy feature
   - free SSL (https)
   - PHP 8.2 or newer
   - support for real server cron (optional but useful)
2. Use the host's one-click **Install WordPress**.
3. Point the domain to the host (the host's documentation explains the DNS settings). Turn on **SSL / force HTTPS**.
4. In WordPress, go to **Settings → General**:
   - Site Language: **Монгол** (if it is not listed, install it via Settings → General; WordPress downloads it)
   - Timezone: **Ulaanbaatar**
   - Date format: `Y-m-d`
5. Go to **Settings → Permalinks** and choose **Post name**. This gives clean URLs like `/product/alkh-500g/`.
6. Go to **Users** and create the accounts:
   - 1–2 **Administrators** (the owner, plus the developer during setup). Use strong passwords.
   - Everyone else gets the **Shop Manager** role.
   - Never share one login between people.

## Phase 2: Theme and plugins (keep this list short)

**Theme:** Appearance → Themes → Add New → **Astra** (free). Do **not** import a heavy "starter template" that installs a page builder. If you use a starter template, pick one marked "Block editor / Gutenberg".

**Plugins** (Plugins → Add New, all free):

| # | Plugin | Why |
|---|---|---|
| 1 | **WooCommerce** | The shop itself |
| 2 | **MN QPay Gateway** (from this repo, upload as a zip) | QPay payments |
| 3 | **Yoast SEO** | Page titles and descriptions, sitemap |
| 4 | **UpdraftPlus** | Backups to Google Drive (a second copy, separate from the host's) |
| 5 | **Wordfence Security** | Firewall, login protection, **two-factor login** |
| 6 | **WP Mail SMTP** | Makes sure order e-mails actually arrive |
| 7 | **Loco Translate** | Fix or translate any website text to Mongolian without code |
| 8 | **Cyr-To-Lat** | Turns Cyrillic product names into Latin URLs (`/алх` → `/alkh`). After installing, check that a new product gets a Latin URL. If it does not, type the URL slug by hand in Latin. |
| later | **TranslatePress** | English/Chinese versions (Phase 7) |
| later | **Facebook for WooCommerce** (official) | Show products on your Facebook page and Instagram |

Also install the **WooCommerce mobile app** (iPhone/Android, official) on the phones of the people who handle orders. It gives instant new-order alerts and lets you change order status.

> **Rule:** If you want a new feature, first ask: "Can WooCommerce already do this?" Only add a plugin if it has more than 100,000 active installs, was updated in the last 3 months and has good reviews. Test it on **staging** first.

## Phase 3: WooCommerce settings

**WooCommerce → Settings → General**
- Store address: the factory address in Ulaanbaatar
- Selling location(s): **Mongolia** (add others later)
- Currency: **Mongolian tögrög (₮)**
- Currency position: **Right with space** (shows as `25,000 ₮`)
- Thousand separator `,` · Decimal separator `.` · Number of decimals **0**

**WooCommerce → Settings → Products → Inventory**
- Manage stock: **on**
- Hold stock (minutes): **60**. Unpaid QPay orders are cancelled after 1 hour and the stock is released. A payment that arrives later is still detected and recorded.
- Notifications: low stock threshold **5**; out of stock **0**. Low-stock e-mails go to the shop e-mail address.
- Out of stock visibility: choose whether out-of-stock items are **shown as "Дууссан"** (recommended for a reputable factory) or hidden.

**WooCommerce → Settings → Accounts & Privacy**
- Allow guest checkout: **on** (customers should not be forced to register)
- Allow customers to create an account during checkout: on
- Privacy policy page: set it (see Phase 5)

**Checkout fields** (edit the Checkout page with the block editor):
- Make **Phone** required, so you can call the customer about their order.
- Keep **Company** optional, for business customers.
- With pickup as the only option (Phase 4), the block checkout shows a **Pickup** choice and does **not** ask for a delivery address. Customers only enter their name, phone and e-mail.

**WooCommerce → Settings → Emails**
- Set the "From" name to the shop name and the "From" address to a real mailbox on your domain.
- Set up **WP Mail SMTP** with the mailbox provider (Google Workspace, Zoho or the host's mail).
- Send a test e-mail.

## Phase 4: Pickup at the factory (no delivery for now)

Customers **pay online with QPay, then come to the factory to collect**.

1. **WooCommerce → Settings → Shipping → Local pickup** (the block-checkout pickup settings):
   - Enable local pickup: ✔
   - Title: **Үйлдвэрээс өөрөө авах**
   - Cost: **0**
   - Add one pickup location: **Бахь Бат Барилгын Материал**, with the factory address and the details "[Даваа–Баасан 09:00–18:00]. Захиалгын дугаараа хэлж авна."
2. Do **not** add delivery methods (flat rate or free shipping). Customers then cannot choose delivery by mistake.
3. Edit the **"Processing order"** e-mail (WooCommerce → Settings → Emails → Processing order → Additional content). Write: "Төлбөр баталгаажлаа. Захиалгаа [ажлын цаг]-д үйлдвэрээс авна уу. Хаяг: [...]. Захиалгын дугаараа хэлнэ үү. Утас: [...]". This e-mail is sent automatically the moment QPay confirms payment.

Because the factory is in an industrial zone, **directions are the most important information on the site**. Show these on the Contact page, the pickup page and in the e-mail:
- a Google Maps pin
- a photo of the gate or sign
- a nearby landmark or bus stop

**Adding delivery later:** if delivery is wanted one day, add "Flat rate" or "Free shipping" methods in the same Shipping settings. Nothing else on the site needs to change.

## Phase 5: Pages and menus

Create these pages with the block editor. Drafts of the text are in `page-templates.md`.

1. **Нүүр (Home)**: a large photo of the factory or products, a short trust message, main categories, best-sellers, and an info strip: "QPay-ээр онлайн төлөөд үйлдвэрээс шууд аваарай" (pay online with QPay, collect at the factory)
2. **Дэлгүүр (Shop)**: created by WooCommerce
3. **Бидний тухай (About us)**: a short version at launch (what you make, where you are, photos). Add the history later.
4. **Захиалга авах ба төлбөр (Pickup & payment)**: how to pay, where and when to collect, the map
5. **Холбоо барих (Contact)**: phone, Facebook, e-mail, address, map (Google Maps embed block), opening hours
6. **Буцаалт ба баталгаа (Returns & warranty)**
7. **Нууцлалын бодлого (Privacy policy)**

Set up the menus in **Appearance → Menus** (or the Astra header builder):
- Main menu: Нүүр · Бүтээгдэхүүн (categories) · Бидний тухай · Захиалга авах · Холбоо барих
- Footer menu: the policies, plus phone and Facebook

**Search and filtering:** add the **Product Search** block to the header. On the Shop and category pages, add WooCommerce's **Product Filters** blocks (price, category, attribute such as brand/size, stock status). Filters only work for things you enter consistently, so use **Attributes** (Products → Attributes) such as `Хэмжээ` (size), `Материал` (material) and `Брэнд` (brand).

## Phase 6: Catalogue structure

- **Categories** (Products → Categories), at most two levels deep. The final list will be built from your Excel product list. A starting example:
  - Барилгын материал › …
  - Төмөр эдлэл / металл бүтээгдэхүүн › …
  - Бэхэлгээ (боолт, шураг, хадаас)
  - Гар багаж › Алх, Түлхүүр, Халив…
  - Цахилгаан багаж
- Give every product an **SKU** (your internal code). Bulk price and stock updates by spreadsheet depend on it.
- Add the first 10 products by hand (see the Family Maintenance Guide). Bulk-import the rest with **Products → Import** (CSV from Excel).

## Phase 7: QPay

Follow `03-qpay-integration.md`. Test fully in **sandbox** first.

## Phase 8: SEO, security and backups

Follow `04-seo-security-backups.md`.

## Phase 9: Launch checklist

- [ ] 3 real test orders with small real QPay payments (e.g. a 100₮ test product), from 3 different bank apps, then refund them
- [ ] One test order paid **after** the 60-minute hold time. It must still be marked paid within 5 minutes, with a warning note.
- [ ] Order e-mails arrive (customer and shop) and do not go to spam
- [ ] Checked on 2 phones (Android and iPhone) and on a computer
- [ ] All prices show in ₮ with no decimals
- [ ] Checkout offers only pickup and does not ask for an address
- [ ] The "Processing order" e-mail shows the pickup address, hours and phone
- [ ] About, Contact, Pickup, Returns and Privacy pages are filled in
- [ ] Backups: UpdraftPlus has made its first backup to Google Drive
- [ ] Wordfence two-factor login is on for every Administrator
- [ ] Sandbox mode is **off**, and QPay **debug log** is off
- [ ] Yoast sitemap submitted to Google Search Console
- [ ] The Family Maintenance Guide is printed and shared with the family

## Phase 10 (later, without rebuilding)

- English/Chinese language versions: TranslatePress (see `05-ebarimt-and-future.md`)
- Card payments, automatic e-barimt, wholesale prices for businesses, Facebook catalogue
