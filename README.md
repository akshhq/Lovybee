# LovyBee | E-commerce Storefront

[![CI](https://github.com/akshhq/Lovybee/actions/workflows/ci.yml/badge.svg)](https://github.com/akshhq/Lovybee/actions/workflows/ci.yml)
[Development website](https://lovybee.vercel.app/) · [Source code](https://github.com/akshhq/Lovybee)

LovyBee is a custom direct-to-consumer storefront for a brand combining beauty products and distinctive everyday lifestyle items, including 3D-printed lighting, decor and accessories. Built by AkshHQ as a responsive, product-led shopping experience.

**Current status:** the storefront and public catalogue are deployed for review. The external commerce integration is in development; live purchases, merchant inventory, authenticated customer accounts, fulfilment and form delivery are not enabled.

## Storefront experience

- **Skin care & Beauty:** soft blush and lilac visual direction.
- **Lifestyle:** warm amber/bronze visual direction, including 3D creations.
- Responsive hero carousel, category galleries and full collection pages.
- Product discovery through search and filters, individual product galleries and variant selection.
- Cart, wishlist and account interfaces; local development fixtures allow interaction testing without creating real orders or customer records.
- Custom product enquiry experience and an image-only 360-degree preview approach for approved assets, without distributing original printable geometry.
- Optimized WebP product imagery, deliberate responsive typography and layout, metadata and accessible navigation.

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

On the original developer workspace only, with private fixtures installed, use `npm run build:local` and serve the resulting `out/` on localhost to review sample cart, checkout and account interfaces. These are synthetic records; never publish that artifact.

## Local staging build

The staged runtime catalogue supports an explicit isolated HTTPS WooCommerce host, with a read-only mode and a separately enabled test-checkout mode. Example only (substitute the approved test host):

```powershell
$env:NEXT_PUBLIC_WOO_CATALOG_ORIGIN = 'https://staging.store.lovybee.com'
$env:NEXT_PUBLIC_WOO_CATALOG_MODE = 'staging-read'
npm run build:staging
```

Only after real test-gateway and hosted-checkout verification may the staging mode be changed to staging-checkout. Production checkout is not enabled by this code. Product data, images, tags and prices are read from the public Woo Store API; no merchant secrets belong in frontend configuration.

## Public review deployment

```sh
npm run build:release
```

This command disables local fixtures, test commerce configuration and form endpoints, builds the public catalogue, and verifies the export. Publish only the contents of `out/`, not the project source. The Vercel project watches GitHub `main` and builds on updates using `vercel.json`. GitHub Actions independently validates the code. GitHub Pages and old FTPS workflows are retired.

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

## Roadmap

1. Provision approved isolated WooCommerce staging and connect one product.
2. Verify live product/variant data, price and stock revalidation, runtime catalogue and product route behavior.
3. Test hosted guest checkout, account access, Razorpay and ShipKia integration.
4. Configure authenticated business mail and validated contact/customization forms.
5. Complete merchant acceptance, security checks and commercial deployment.

For portfolio use, describe the verified storefront and engineering work separately from planned integrations. Do not present development fixtures as real customers, orders or payments.
