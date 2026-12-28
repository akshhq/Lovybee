# LovyBee | E-commerce Storefront

[![CI](https://github.com/akshhq/Lovybee/actions/workflows/ci.yml/badge.svg)](https://github.com/akshhq/Lovybee/actions/workflows/ci.yml)
[Development website](https://lovybee.vercel.app/) · [Source code](https://github.com/akshhq/Lovybee)

LovyBee is a custom direct-to-consumer storefront for a brand combining beauty products and distinctive everyday lifestyle items, including 3D-printed lighting, decor and accessories. Built by AkshHQ as a responsive, product-led shopping experience.

**Current status** — Git-connected Vercel catalogue for review. Commercial hosting and merchant approval are pending. Live purchasing, authenticated accounts, payment, fulfilment and contact delivery are disabled.

The December workbook has 21 rows. The local catalogue contains 19 separate listings, 12 in Lifestyle and 7 in Skin care & Beauty. Two records are withheld. Clean photos lead the galleries. Related choices link to distinct listings until grouping is approved. Supplied prices are informational and stock remains unconfirmed. The three campaign scenes combine current catalogue photos with a new studio backdrop. Confirm artwork and catalogue rights before commercial launch.

## Storefront experience

- **Skin care & Beauty** uses the berry pink of the patch packaging with blush and lilac. The collection has 2 Acne Patches listings and 5 Korean Nails listings.
- **Lifestyle** uses citrus yellow, coral and aubergine. The collection has 3 Lamps, 3 Gaming Accessories, 4 Idols and 2 Home Décor listings.
- Shop by Category puts all populated categories in a single responsive grid. On desktop, hover or focus a collection link to see its categories. Click the label or chevron to open the collection. Navigation, breadcrumbs, filters and shortcuts use the same category slugs. Empty categories stay hidden. Idols have their own `/lifestyle/collection/?subcategory=idols` listing. The old `?subcategory=home-decor&group=idols` link still works.
- The full-width slider pairs lifestyle items with beauty products. Responsive WebPs, the separate wordmark and “Love your skin. Be your best” adapt to mobile, tablet and desktop. Touch, arrow keys and reduced motion are supported.
- Shared curved collection galleries with flat reduced motion, filtered listings with linkable filters, and a photo-first product layout. The gallery sits left on desktop and above the details on phones.
- The homepage and collection galleries show Curated Picks while sales rankings are unavailable. Fresh Arrivals requires a separate list of eligible WooCommerce IDs. Reviews stay hidden until permission, redaction and transcripts are complete.
- Product discovery through search and filters, individual product galleries and variant selection.
- Cart, wishlist and account interfaces; local development fixtures allow interaction testing without creating real orders or customer records.
- Custom product enquiry experience and an image-only 360-degree preview approach for approved assets, without distributing original printable geometry.
- Optimized WebP product imagery, deliberate responsive typography and layout, metadata and accessible navigation.

## WooCommerce catalogue and rankings

Assign each product one parent slug (`lifestyle` or `skin-care-beauty`) and one matching child slug from `src/config/categories.ts`. Products with missing or conflicting mappings are excluded. Preserve the approved SKUs and existing static product routes. The staged adapter supports dashboard products at `/product/?id=…`. New dedicated static routes and changes to the disconnected catalogue require a rebuild.

The shared product shelf and Best selling sort resolve the ordered public IDs returned by `/wp-json/lovybee/v1/shelves` against the current catalogue. Each page needs at least two eligible products in its own scope for **Best Sellers**. Only ranked items appear under that heading. The editorial fallback uses featured selections and gives different categories space on the local collection pages. Editorial flags never count as sales.

The optional WooCommerce job ranks parent products by verified net units over 30 days, with a minimum of two units each. It requires a production store, a trusted live-payment verifier, a working hourly schedule and confirmed refund handling. Verify those on the merchant side before connecting a production feed. The public release keeps commerce disconnected. The browser receives no order records or private credentials.

## Technology

| Layer | Technology / approach |
| --- | --- |
| Frontend | Next.js App Router, React, TypeScript |
| Styling and animation | Tailwind CSS, Motion |
| Catalogue | Typed product and variant records, reusable components |
| Build | Next.js static export to HTML, CSS and JavaScript |
| Quality | ESLint, TypeScript, automated catalogue and WooCommerce fixture tests, static export verification |
| Source / deployment | GitHub, GitHub Actions CI, Git-connected Vercel review deployment |
| Planned external commerce | WooCommerce / WordPress / MySQL, Razorpay, ShipKia |

## Architecture

The frontend is deployed independently of the commerce system. The intended production arrangement is:

```text
Static Next.js storefront
    |
    | Public WooCommerce Store API (live catalogue)
    v
External WooCommerce store
    |-- product, variant, inventory and price records
    |-- hosted cart/checkout and customer accounts
    |-- Razorpay payment integration
    +-- ShipKia fulfilment integration
```

WooCommerce is intended to be the single source of truth for pricing, availability and orders, subject to approved merchant setup. The staged runtime catalogue now fetches and revalidates public product data from WooCommerce, so ordinary dashboard updates do not need a frontend rebuild when the actual store is connected. Stock, price and availability must be rechecked before checkout, with WooCommerce responsible for the final payable amount. New products use the pre-exported /product/?id=… route; dedicated SEO-friendly slugs still need a later approved rebuild or hybrid strategy.

The repository contains a staged runtime catalogue and gated WooCommerce checkout adapter with fixture tests. Actual merchant configuration, approved catalogue import, authenticated customer accounts, notifications and payment/shipping acceptance tests remain pending. Commercial launch is planned on separate approved hosting.

## Local development

Requires Node.js 22+ and npm.

```sh
npm ci
npm run dev
npm run lint
npm run typecheck
npm test
```

With the private fixtures installed, run `npm run build:local` then `python -X utf8 -B scripts/test-storefront.py local` to verify the isolated account and read-only checkout on loopback. The order action stays disabled. Never publish that artifact.

## Local staging build

The staged runtime catalogue supports an explicit isolated HTTPS WooCommerce host, with a read-only mode and a separately enabled test-checkout mode. Example only (substitute the approved test host):

```powershell
$env:NEXT_PUBLIC_WOO_CATALOG_ORIGIN = 'https://staging.store.lovybee.com'
$env:NEXT_PUBLIC_WOO_CATALOG_MODE = 'staging-read'
npm run build:staging
```

Only after real test-gateway and hosted-checkout verification may the staging mode be changed to staging-checkout. Production checkout is not enabled by this code. Product data, images, tags and prices are read from the public Woo Store API; no merchant secrets belong in frontend configuration.

## Disconnected release verification

```sh
npm run build:release
```

Release mode disables local fixtures, test commerce and form endpoints. It removes superseded photos from the generated export and verifies the remaining files. Only reviewed static output can be released after approval. The existing Vercel configuration watches main. Pushing main updates the public catalogue, with no payment or order processing.

The separate npm run build:staging mode accepts only an explicit HTTPS test/staging origin; production is still blocked. A reviewed production commerce release mode and real staging acceptance are required before enabling shopping transactions. Static hosting does not read local environment files at runtime; `NEXT_PUBLIC_*` values must be safe for public exposure.

## Project structure

```text
src/app/             Page routes and SEO metadata
src/components/      Storefront, collection galleries and shopping UI
src/config/          Site and provider configuration
src/data/            Typed catalogue and editorial content
src/lib/             Catalogue, media and gated WooCommerce adapter
public/images/       Optimized web imagery
scripts/             Build modes and release checks
docs/                Design and hosting/security guidance
.github/workflows/   CI workflow
```

## Engineering and security

Separation of public storefront data from private merchant operations, typed variant mapping, fail-closed commerce checks, separate local/release builds, verified static artifacts and restricted public media. Credentials, private customer data, original source models and client documents are never intended for the public build. See [hosting and security guidance](docs/HOSTING-SECURITY.md) and [security policy](SECURITY.md).

## Local verification

Python Playwright and locally installed Chrome are required for browser checks. Use the reserved test origin below only with the intercepted test harness. It handles all remote requests locally. Finish with the disconnected build.

```powershell
$env:NEXT_PUBLIC_WOO_CATALOG_ORIGIN = 'https://staging.example.test'
$env:NEXT_PUBLIC_WOO_CATALOG_MODE = 'staging-checkout'
npm run build:staging
python -X utf8 -B scripts/test-storefront.py staging
Remove-Item Env:NEXT_PUBLIC_WOO_CATALOG_ORIGIN
Remove-Item Env:NEXT_PUBLIC_WOO_CATALOG_MODE
npm run build:release
python -X utf8 -B scripts/test-storefront.py release
```

Lint, TypeScript, 56 tests, the release scan and local Chrome checks at 320, 390, 768, 1024 and 1440 px passed. Both npm audits returned zero known advisories. Browser tests cover 36 routes per width, targeted axe scans, interactions and intercepted cart handoff. Merchant-side validation remains open.

The offline catalogue generator requires the reviewed private intake. It is separate from npm builds. Keep original files, workbooks, private import drafts and browser evidence off public hosts. Static product routes, sitemap and editorial art need a rebuild when changed.

## Optional merchandising

The separate WordPress plugin in `woocommerce/lovybee-shelves.php` caches public product IDs only for the storefront. Run `php woocommerce/shelves-test.php` for an isolated aggregation check. Never upload the test file. The plugin needs merchant review, WP scheduling, publication-date validation and a trusted server-side live-payment verifier. Sales rankings default to off. Neither this plugin nor any checkout handler runs on the static host.

## Launch sequence

**Setup order** — domain → dedicated cPanel → SSL and DNS → WooCommerce → catalogue import → storefront integration → Razorpay → ShipKia → end-to-end testing.

Target lovybee.com for the static frontend and store.lovybee.com for WooCommerce in separate document roots on ServerPlanet. Obtain written approval for platform, catalogue, billing and deployment. Test one approved multi-variant lamp before enabling the wider catalogue.

## Roadmap

1. Provision approved isolated WooCommerce staging and connect one product.
2. Verify live product/variant data, price and stock revalidation, runtime catalogue and product route behavior.
3. Test hosted guest checkout, account access, Razorpay and ShipKia integration.
4. Configure authenticated business mail and validated contact/customization forms.
5. Complete merchant acceptance, security checks and commercial deployment.

For portfolio use, describe the verified storefront and engineering work separately from planned integrations. Do not present development fixtures as real customers, orders or payments.
