# 1. Platform recommendation: WordPress + WooCommerce

## Decision

**Use WordPress + WooCommerce on managed WordPress hosting.** Use one stable free theme, about 10 well-known plugins, and one small QPay plugin (included in this repository).

## Why not Shopify?

Shopify is easier in general. It is the weaker choice **for a Mongolian shop that must take QPay**, for these reasons:

| Concern | Shopify | WooCommerce |
|---|---|---|
| **QPay** (the must-have) | Shopify Payments is not available in Mongolia. The only QPay option found is a new third-party app ("QPay by CartDNA", launched 2025). It has a paid licence and no reviews yet. If that one company stops supporting it, your checkout stops working and you cannot fix it. | You control the QPay integration. This repo includes a small plugin that verifies every payment with QPay. A free community plugin also exists as a fallback, but it appears unmaintained. Any PHP developer in Ulaanbaatar can maintain the plugin. |
| **Transaction fees** | Shopify adds its own fee on orders paid through third-party gateways, on top of the monthly plan | No platform fee. You pay only QPay's fee |
| **e-barimt** | Depends on third-party apps | Can be connected later through QPay's e-barimt service or a small add-on, without rebuilding |
| **Mongolian language** | Possible, but Mongolian translation of checkout emails is limited | WordPress has a Mongolian (`mn`) language pack. Missing words can be translated in the admin with Loco Translate, without code |
| **Ownership** | Your shop lives on Shopify's platform | You own the files and the database. You can move to another host at any time |
| **Maintenance effort** | Lowest | Low, if you follow the rules below (managed hosting, few plugins, monthly update routine) |

**When Shopify would be the better choice:** if you could not find any developer for the initial setup. That is not your situation, because this repo gives you the setup.

## How we keep WooCommerce low-maintenance

WooCommerce's usual weaknesses are breakage from updates, slow sites and hacked sites. These rules address them:

1. **Managed WordPress hosting.** The host does server updates, security, daily backups and SSL, and gives you a "staging" copy to test updates on.
2. **No page builders** (Elementor, Divi and similar). Use the built-in WordPress block editor and one stable theme (**Astra**, free). Page builders are the main cause of "design broke after an update".
3. **About 10 plugins, all well known**, each with millions of installs (list in `02-setup-guide.md`). Never install "nulled" (pirated) premium plugins.
4. **No edits to theme files.** Colours, logo and menus are set in the theme's settings, so updates cannot overwrite them.
5. **Separate roles.** Family members get the **Shop Manager** role: they can manage products and orders but cannot install plugins or change themes. One or two people hold the **Administrator** role.
6. **A monthly "update day" routine** with a backup first (see the Family Maintenance Guide).
7. **The only custom code is the QPay plugin**, kept in this Git repository with documentation.

## Expected yearly running costs (estimates; check current prices)

| Item | Approximate cost |
|---|---|
| Managed WordPress hosting (Asia data centre, daily backups, staging) | USD 15–35 / month |
| `.mn` domain (from a Mongolian registrar, e.g. Datacom) or `.com` domain | roughly USD 30–60 / year for `.mn` |
| WordPress, WooCommerce, Astra, all plugins listed | Free |
| QPay | Per-transaction fee under your merchant contract |
| Optional: TranslatePress (2+ extra languages), staging tools | ~USD 100 / year, only if needed |
