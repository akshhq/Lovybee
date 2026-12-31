> Historical reference. For the current Node storefront use [Search discovery](SEO.md) and [Owner activation](SEO-LAUNCH.md).

> Historical evidence. For the Node runtime, use [current verification](VERIFICATION.md) and [VPS guide](VPS.md).

# Lovy Bee — Structured Data Architecture (`JSON-LD`)

All structured data is generated centrally in [src/lib/seo.ts](../src/lib/seo.ts) and rendered through [src/components/JsonLd.tsx](../src/components/JsonLd.tsx), which escapes `<` as `\u003c` inside `<script type="application/ld+json">`.

## 1. Stable Entity `@id` Graph

| Entity | `@id` Pattern | Where Defined |
|---|---|---|
| Organization | `<siteUrl>/#organization` | Root layout (`src/app/layout.tsx`) |
| Brand Logo (`ImageObject`) | `<siteUrl>/#logo` | Root layout (`src/app/layout.tsx`) |
| WebSite | `<siteUrl>/#website` | Root layout (`src/app/layout.tsx`) |
| WebPage / CollectionPage / AboutPage / ContactPage | `<canonicalUrl>#webpage` | Each public page route |
| BreadcrumbList | `<canonicalUrl>#breadcrumb` | Public sub-pages, homepage, product pages |
| ItemList | `<canonicalUrl>#itemlist` | `/`, `/shop/`, collection & listing pages |
| Product | `<siteUrl>/products/<slug>/#product` | Each `/products/[slug]/` page |
| FAQPage | `<canonicalUrl>#faq` | `/about/`, `/contact/` (matches visible `<details>` Q&A) |

## 2. Schema Types by Route

| Route | Schema Types Emitted | Notes |
|---|---|---|
| All pages (via `layout.tsx`) | `Organization`, `ImageObject` (logo), `WebSite` (`SearchAction` targeting `/shop/?q={search_term_string}`) | Single root `@graph` |
| `/` | `CollectionPage`, `BreadcrumbList`, `ItemList` | Featured products list + latest `dateModified` from catalogue |
| `/shop/` | `CollectionPage`, `BreadcrumbList`, `ItemList` | All 19 visible products |
| `/lifestyle/` | `CollectionPage`, `BreadcrumbList`, `ItemList` | Lifestyle products (12 visible) |
| `/lifestyle/collection/` | `CollectionPage`, `BreadcrumbList`, `ItemList` | Filterable Lifestyle collection listing |
| `/skin-care-beauty/` | `CollectionPage`, `BreadcrumbList`, `ItemList` | Skin care & Beauty products (7 visible) |
| `/skin-care-beauty/collection/` | `CollectionPage`, `BreadcrumbList`, `ItemList` | Filterable Skin care & Beauty listing |
| `/products/[slug]/` (19 pages) | `WebPage`, `BreadcrumbList`, `Product`, `ImageObject[]`, `PropertyValue[]`, `Offer` (factual) | `sku`, `color`, `material` emitted only when present in catalogue |
| `/about/` | `AboutPage`, `BreadcrumbList`, `FAQPage` | Q&A matches visible Common questions `<details>` block |
| `/contact/` | `ContactPage`, `BreadcrumbList`, `FAQPage` | Q&A matches visible Enquiry questions `<details>` block |
| `/privacy-policy/` | `WebPage`, `BreadcrumbList` | Preserves draft legal transparency |
| `/terms/` | `WebPage`, `BreadcrumbList` | Preserves draft legal transparency |
| `/cart/`, `/checkout/`, `/account/`, `/account/profile/`, `/wishlist/`, `/product/` | Root graph only | Marked `noindex, nofollow` |

## 3. Data Integrity & Rich-Result Rules

- **No invented ratings or reviews:** `aggregateRating` is emitted ONLY if `product.rating` exists (currently 0 of 19 static products carry ratings).
- **No unconfirmed availability:** `Offer.availability` (`InStock`) is intentionally omitted on static catalogue exports because live stock is only confirmed on active checkout/marketplace channels.
- **No invented prices:** `Offer` with `price` and `priceCurrency: "INR"` is emitted only when `product.listedPrice` is present and visible on the page (17 of 19 products). Two items (`spiral-vase-3d-lamp-white`, `spiral-vase-3d-lamp-transparent`) show `"Price on enquiry"` and omit `Offer`.
- **Marketplace URLs:** When `amazonUrl` or `flipkartUrl` is populated in product data, separate `Offer` entries with seller `Amazon` / `Flipkart` are automatically emitted.
- **No fabricated `LocalBusiness`:** No street address, opening hours, or phone number are invented; `areaServed` is set strictly to `India`.
- **FAQPage expectations:** `FAQPage` markup reflects visible on-page Q&A for semantic extraction and answer engines. It does not guarantee Google FAQ rich results, which Google restricts for most commercial sites.
- **Gallery captions:** `Product.image` uses `buildContextualImageAlt()` so multi-image galleries emit unique `ImageObject.caption` values matching rendered `alt` attributes.

## 4. Verification

Automated validation via `npm run seo:validate` parses every `<script type="application/ld+json">` block in `out/`, checks for valid JSON and `schema.org` `@context`, and verifies every internal `@id` reference resolves on-page or against root entities (`#organization`, `#website`, `#logo`).

Latest release build totals: **66 JSON-LD blocks**, **190 `@id` definitions**, **0 syntax or reference errors**.
