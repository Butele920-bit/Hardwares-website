# 4. SEO, security, backups and updates

## SEO for Mongolian search

Most Mongolian shoppers search on Google, in Cyrillic, and often find shops through Facebook.

1. **Yoast SEO → Settings:** set the site name and the organisation (company name, logo). Turn on the XML sitemap (it is on by default).
2. **Google Search Console:** add the domain and submit `https://YOURDOMAIN.mn/sitemap_index.xml`. Also create a **Google Business Profile** for the factory with its address, phone and photos. This matters a lot for "багаж Улаанбаатар" (tools Ulaanbaatar) searches.
3. **For every product and category**, in the Yoast box below the editor:
   - **SEO title** (at most about 60 characters): `Product name + key feature | Shop name`, e.g. `Ган алх 500гр – бат бөх бариултай | [Нэр] Үйлдвэр`
   - **Meta description** (at most about 155 characters), in Mongolian. Say what the product is, the main benefit and "Улаанбаатарт хүргэлттэй" (delivery in Ulaanbaatar).
4. **Clean URLs:** permalinks set to "Post name", plus Cyr-To-Lat for Latin slugs. Do not change a product's URL after it has been published. If you must, Yoast Premium or the host can add a redirect.
5. **Write product names the way customers search**: Mongolian first, then the common Russian or English term in brackets if people use it (e.g. "Түлхүүрийн иж бүрдэл (ключ)").
6. **Photos:** name the files in Latin before uploading (`gan-alkh-500g.jpg`). Fill in the image **Alt text** in Mongolian. Keep each image under about 300 KB (use the free squoosh.app or tinypng.com to shrink them).
7. **Fast site:** managed hosting with page caching turned on, images compressed, no page builder.
8. **Content that brings visitors in winter**: short articles (Posts) such as "Өвлийн улиралд багажаа хэрхэн хадгалах вэ" (how to store tools in winter) or "Засварын улиралд бэлдэх 10 багаж" (10 tools to prepare for repair season). Share each one on Facebook.

## Security basics

| Area | What to do |
|---|---|
| Logins | Every person has their own account. Use strong passwords stored in the phone's password manager. **Wordfence two-factor login** is required for Administrators and recommended for Shop Managers. |
| Roles | Family members are **Shop Managers**, not Administrators |
| Login protection | Wordfence: limit login attempts and turn on the firewall (basic, free) |
| HTTPS | Forced site-wide by the host (the padlock in the browser) |
| Payments | No card or bank data ever touches your server. The QPay plugin checks every payment directly with QPay (see doc 03). The QPay **Client secret** is stored only in WooCommerce settings. Never put it in e-mails, chats or Git. |
| Customer data | Collect only what delivery needs: name, phone, address, optional e-mail. Have a Privacy Policy page. Delete test orders after launch. Never export customer lists to personal USB sticks or chat apps. |
| Plugins | Only from wordpress.org or the official vendor. Never use "nulled" or cracked plugins. Delete (not just deactivate) any plugin you stop using. |
| Computer hygiene | Log into the admin only from your own devices. Do not save the password on shared computers. |
| If you suspect a hack | 1) Call the host's support. They can scan the site and restore yesterday's backup. 2) Change all passwords. 3) Change the QPay Client secret in the QPay portal, then in WooCommerce. |

## Backups: two independent copies

1. **Host backups (automatic, daily, about 14–30 days).** Nothing to do except check once that they exist.
2. **UpdraftPlus to Google Drive** (a copy outside the host, in case the host account has problems):
   - Settings → UpdraftPlus Backups → Settings
   - Files backup: **weekly**, keep **4**
   - Database backup: **daily**, keep **14**. The database holds the orders, which change every day.
   - Remote storage: **Google Drive**, using a company Google account, not a personal one
   - Turn on the e-mail report
3. **Before every update day**, click **"Backup Now"** in UpdraftPlus.
4. **Every 3 months, test the backup:** ask the host to restore yesterday's backup into **staging** and check that the site opens. An untested backup is not a backup.

## Updates without breaking the design

| What | How often | How |
|---|---|---|
| WordPress minor/security updates (e.g. 6.8.1 → 6.8.2) | Automatic | Nothing to do |
| Wordfence, Yoast, UpdraftPlus, WP Mail SMTP, Loco, Cyr-To-Lat | Automatic (Plugins → "Enable auto-updates") | Nothing to do |
| **WooCommerce, the Astra theme, WordPress major versions (6.x → 7.0), PHP version** | Monthly **update day**, waiting about **2 weeks after a major release** | Backup → update on **staging** first → test → update the live site → test (checklist in the Family Guide) |
| MN QPay Gateway | Only when a developer changes it | A developer uploads the new zip |

The design stays stable because there are no page builders, no edits to theme files and no custom CSS beyond a few lines in **Appearance → Customize → Additional CSS**. All design settings live in the database and survive updates.
