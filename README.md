# LovyBee | E-commerce Storefront

[![CI](https://github.com/akshhq/Lovybee/actions/workflows/ci.yml/badge.svg)](https://github.com/akshhq/Lovybee/actions/workflows/ci.yml)
[Development website](https://lovybee.vercel.app/) · [Source code](https://github.com/akshhq/Lovybee)

LovyBee is a custom direct-to-consumer storefront for a brand combining beauty products and distinctive everyday lifestyle items, including 3D-printed lighting, decor and accessories. Built by AkshHQ as a responsive, product-led shopping experience.

**Current status** — Git-connected Vercel catalogue for review. Commercial hosting and merchant approval are pending. Live purchasing, authenticated accounts, payment, fulfilment and contact delivery are disabled.

The December workbook has 21 rows. The local catalogue contains 19 separate listings, 12 in Lifestyle and 7 in Skin care & Beauty. Two records are withheld. Clean photos lead the galleries. Related choices link to distinct listings until grouping is approved. 17 supplied prices support cart estimates and stock remains unconfirmed. The three campaign scenes combine current catalogue photos with a new studio backdrop. Confirm artwork and catalogue rights before commercial launch.

## Storefront experience

- **Skin care & Beauty** uses a muted berry accent with soft blush and lilac. The collection has 2 Acne Patches listings and 5 Korean Nails listings.
- **Lifestyle** uses warm bronze, soft amber and espresso. The collection has 3 Lamps, 3 Gaming Accessories, 4 Idols and 2 Home Décor listings.
- Shop by Category puts all populated categories in a single responsive grid. On desktop, hover or focus a collection link to see its categories. Click the label or chevron to open the collection. Navigation, breadcrumbs, filters and shortcuts use the same category slugs. Empty categories stay hidden. Idols have their own `/lifestyle/collection/?subcategory=idols` listing. The old `?subcategory=home-decor&group=idols` link still works.
- The full-width slider pairs lifestyle items with beauty products. Responsive WebPs, the separate wordmark and “Love your skin. Be your best” adapt to mobile, tablet and desktop. Touch, arrow keys and reduced motion are supported.
- Shared curved collection galleries with flat reduced motion, filtered listings with linkable filters, and a photo-first product layout. The gallery sits left on desktop and above the details on phones.
- Editorial selections use Curated Picks. Fresh Arrivals requires a separate list of eligible WooCommerce IDs. Reviews stay hidden until permission, redaction and transcripts are complete.
- Product discovery through search and filters, individual product galleries and variant selection.
- A persistent local cart and wishlist, with quantity controls, move to cart, line totals and a separate Buy Now review. Checkout and account access require approved WooCommerce configuration.
- Custom product enquiry experience and an image-only 360-degree preview approach for approved assets, without distributing original printable geometry.
- Optimized WebP product imagery, deliberate responsive typography and layout, metadata and accessible navigation.

## Current implementation

The Next.js App Router, React, TypeScript, Tailwind and Motion site exports portable HTML to `out/`. Node is a build tool. No host, server, DNS changes or payment keys are required to review it. The remote review site may differ from this local work.

- The shop, both full collections and each product have pre-rendered discovery content. Listing filters and search use the URL after hydration. The first photo leads each gallery. A 360° view appears only for an approved frame set. Never ship source geometry.
- Assign exactly one parent and one matching child slug from `src/config/categories.ts`. Keep each listing independent until grouping is approved. Local carts persist product, choice and quantity only, with integer paise calculations, cross-tab updates and a separate tab-scoped Buy Now selection. Unpriced products cannot be ordered. No shipping, tax, stock reservation, payment or customer record is simulated.
- Connected mode uses the public Woo Store API. One catalogue refresh runs on navigation, focus, reconnect and about every 20 seconds while visible, with bounded retries. On failure the last discovery list remains visible, offers disappear and purchasing pauses. An empty feed needs investigation. Approval and a clean rebuild are required for structural changes.
- Home uses Fresh Arrivals only from publication data, then Best Sellers only with at least two qualified products in scope. Otherwise Curated Picks links to default browsing. `woocommerce/lovybee-shelves.php` supplies ordered IDs only. Its 30-day net-unit ranking requires hourly refresh, verified production captures and refund reconciliation. It defaults to no verified sales. Customer reviews are hidden pending consent and redacted assets.
- `woocommerce/lovybee-contact.php` is an uninstalled server component. The disconnected contact form prepares a message for copying. Email is required, WhatsApp optional. Approval of draft policies, sender, delivery and recipients is outstanding.

## Local verification

Use Node 22, npm and PHP 8.4 CLI. Browser checks require Python Playwright and Chrome. Run each browser suite immediately after its matching build. Builds replace the same output directory.

```sh
npm ci
npm run dev
# Stop the development server before production checks
npm run lint
npm run typecheck
npm test
npm run snapshot
php woocommerce/shelves-test.php
php woocommerce/contact-test.php
php woocommerce/acceptance-test.php
npm run build:local
python -X utf8 -B scripts/test-storefront.py local
npm run build:release
node scripts/check-public-assets.mjs public
node scripts/check-public-assets.mjs out
node scripts/verify-static.mjs
npm run seo:validate
python -X utf8 -B scripts/test-storefront.py release
python -X utf8 -B scripts/check-discovery.py
```

The GitHub workflow validates code, offline contracts, snapshot and disconnected export only. There is no deployment step. The CLI payment and delivery checks model expected outcomes with public synthetic inputs. They do not call a provider or validate a real integration.

## Build modes

Supply build inputs through the process environment before invoking npm. See `.env.example`. Never put credentials in this project or public variables.

| Command | Scope |
| --- | --- |
| `build:local`, `build:release` | Disconnected catalogue, no indexing, checkout review only |
| `build:staging` | Explicit staging origin, read-only or isolated checkout handoff, no indexing |
| `build:production` | Approved structural digest and exact origins required, read-only, indexing independently gated |

For **offline** staging checks set these three process variables temporarily, run `npm run build:staging` and `python -X utf8 -B scripts/test-storefront.py staging`. The test intercepts all external requests. Never publish its output. Clear the variables and finish with `npm run build:release`.

```text
NEXT_PUBLIC_WOO_CATALOG_MODE=staging-checkout
NEXT_PUBLIC_WOO_CATALOG_ORIGIN=https://staging.example.test
LB_STAGING_CONTACT=https://staging.example.test/wp-json/lovybee/v1/contact
```

See [integration and launch gates](docs/READINESS.md) for the connected snapshot workflow, approval boundaries, provider checks and rollback. The private development notes and customer files stay out of source control and every export.
