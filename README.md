# Бахь Бат Барилгын Материал: Online Store

The online shop for Бахь Бат Барилгын Материал, a building materials and tools factory in Ulaanbaatar. Customers browse the products, **pay online with QPay and collect at the factory** (no delivery for now; it can be added later in settings).

It is built on **WordPress + WooCommerce** so the family can run it without a programmer.

- **Language:** Mongolian (Cyrillic). English and Chinese can be added later.
- **Currency:** MNT (₮)
- **Payments:** QPay (QR code via any bank app)
- **Custom code:** one small QPay plugin (in this repository). Everything else uses the standard admin panel.

## Read in this order

| # | Document | For whom |
|---|---|---|
| 1 | [Platform recommendation](docs/01-platform-recommendation.md) | Decision makers |
| 2 | [Step-by-step setup](docs/02-setup-guide.md) | Whoever does the initial setup |
| 3 | [QPay integration and error handling](docs/03-qpay-integration.md) | Setup person / developer |
| 4 | [SEO, security, backups, updates](docs/04-seo-security-backups.md) | Administrator |
| 5 | [e-barimt, languages, card payments, winter sales ideas](docs/05-ebarimt-and-future.md) | Owner |
| ★ | [**Family Maintenance Guide**](docs/FAMILY-MAINTENANCE-GUIDE.md) | **Everyone in the family** |
| ✔ | [Information and materials we need](docs/INFORMATION-NEEDED.md) | Owner |
| ✎ | [Starter page text (Mongolian)](docs/page-templates.md) | Content |

## Repository layout

```
docs/                          guides (above)
wordpress-plugin/mn-qpay-gateway/   the QPay payment plugin (upload as a .zip to WordPress)
```

## Making the plugin zip

```bash
cd wordpress-plugin && zip -r mn-qpay-gateway.zip mn-qpay-gateway
```
