# LovyBee Storefront

Development review: [lovybee.vercel.app](https://lovybee.vercel.app/)

[![CI](https://github.com/akshhq/Lovybee/actions/workflows/ci.yml/badge.svg)](https://github.com/akshhq/Lovybee/actions/workflows/ci.yml)

Custom Next.js App Router, React, TypeScript and Tailwind storefront for LovyBee, with 3D Creations and Beauty & Lifestyle collections, product galleries and variants, search and filters, wishlist, cart and customer account routes. Hosted commerce is planned through WooCommerce, Razorpay and Shiprocket.

## Development

Requires Node.js 22+ and npm.

```sh
npm ci
npm run dev
npm run lint
npm run typecheck
npm test
```

On the original developer workspace with the private fixtures installed, for local interactive review only, run `npm run build:local` and serve the generated `out/` on localhost. Local test fixtures are not committed; a normal checkout uses the public catalogue. Sample accounts are not authentic customer records or orders.

## Vercel deployment

GitHub is the source of truth. Deploy the repository root through a Git-connected Vercel project using `main`. `vercel.json` sets the build command, static output directory and security headers; CI still validates changes independently. GitHub Pages and FTPS deployment workflows are retired.

```sh
npm run build:release
```

The release command disables local fixtures and test checkout integrations, compiles the public catalogue, and checks every export file for disallowed content, private assets and broken local paths. The build output is `out/`, never the source tree. A public release is a catalogue, not live commerce until merchant-approved data, hosted checkout and payment/shipping tests are complete. Vercel is for development review only; commercial launch is planned on separate approved hosting.

## Project layout

- `src/app/`: all page routes and SEO metadata
- `src/components/`: storefront, collection galleries, product cards and shopping UI
- `src/config/`, `src/data/`: content and catalogue
- `src/lib/`: catalog, media and gated WooCommerce Store API adapter
- `public/images/`: optimized WebP assets
- `scripts/`: public asset checks, export verification, local/release build modes
- `docs/DESIGN.md` and `docs/HOSTING-SECURITY.md`: design and deployment/security guidance
- `.github/workflows/ci.yml`: automated lint, typecheck, tests and verified static build

Original client media, internal project documents and raw CAD assets are retained offline and excluded from Git. No credentials, customer data, private source models or local deployment artifacts should be committed. See `SECURITY.md` for reporting vulnerabilities.
