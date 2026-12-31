> Historical reference. For the current Node storefront use [Search discovery](SEO.md) and [Owner activation](SEO-LAUNCH.md).

> Historical evidence. For the Node runtime, use [current verification](VERIFICATION.md) and [VPS guide](VPS.md).

> Historical reference. Use [current readiness gates](READINESS.md) and the [README](../README.md) for current behaviour, configuration and acceptance. Hosting and provider activation are deferred.

# Lovy Bee — Comprehensive SEO, AEO, GEO, LLMO & AIO Audit

**Audit date:** 2026-12-27  
**Repository:** `lovybee` (Next.js `16.4.6`, React `19.3.1`, static export `output: "export"`, `trailingSlash: true`, `images: { unoptimized: true }`)  
**Default configured site URL:** `https://lovybee.com` (`NEXT_PUBLIC_SITE_URL` override supported)

---

## Executive Summary

The existing storefront already has a solid static-export foundation (fast pre-rendered HTML, self-hosted `@fontsource` fonts, WebP product photography, clean hyphenated slugs, consistent trailing slashes, and zero backend dependencies). However, several **Critical** and **High** severity gaps currently prevent effective search indexing, entity disambiguation, answer extraction, and LLM retrieval.

---

## Audit Findings

| ID | Issue Description | Affected Pages | Severity | Recommended Solution | Status |
|---|---|---|---|---|---|
| SEO-01 | Root `layout.tsx` hardcodes `robots: { index: false, follow: false }` and `buildPageMetadata` never overrides it, blocking indexing on all public pages. | All indexable routes | **Critical** | Gate indexing by `NEXT_PUBLIC_ALLOW_INDEXING` (`"1"` in `build:release` unless overridden, `"0"` in `local`/`staging`). Keep `/cart/`, `/checkout/`, `/account/`, `/account/profile/`, `/wishlist/`, `/product/`, and `404` always `noindex, nofollow`. | Implemented & Verified |
| SEO-02 | Homepage title `"Lovy Bee — Skin care & Beauty and Lifestyle"` combines with root `title.template: "%s \| Lovy Bee"` producing duplicate brand suffix (`... \| Lovy Bee`). | `/` | **High** | Use `title: { absolute: ... }` on `/` and support absolute titles cleanly in `buildPageMetadata`. | Implemented & Verified |
| SEO-03 | Incomplete structured data graph: only unlinked `Organization` and minimal `Product` exist. Missing `@id` entity graph, `WebSite` + `SearchAction`, `BreadcrumbList`, `CollectionPage`, `ItemList`, `AboutPage`, `ContactPage`, `WebPage`, `Offer` (for visible `listedPrice`), `additionalProperty`, `brand`, and `ImageObject` metadata. | All pages | **Critical** | Centralize `@id`-linked Schema.org JSON-LD builders in `src/lib/seo.ts` and render a single clean `JsonLd` component on every public route. Never invent ratings, reviews, or unconfirmed `InStock` availability. | Implemented & Verified |
| SEO-04 | Missing `/llms.txt` and `/llms-full.txt` machine-readable resources for LLM retrieval and AI search discovery. | Site-wide | **High** | Add static App Router route handlers `src/app/llms.txt/route.ts` and `src/app/llms-full.txt/route.ts` driven directly from `siteConfig`, `categoryConfigs`, and `getVisibleProducts()`, and allow both in `scripts/verify-static.mjs`. | Implemented & Verified |
| SEO-05 | `robots.ts` allows `/` unconditionally even on `staging`/`local` builds and does not disallow non-public utility/transactional routes (`/cart/`, `/checkout/`, `/account/`, `/wishlist/`, `/product/`). | `/robots.txt` | **High** | Return environment-aware rules: `Disallow: /` when indexing is disabled; otherwise allow public content & legitimate search/AI retrieval bots while disallowing transactional/utility paths and referencing `/sitemap.xml`. | Implemented & Verified |
| SEO-06 | `sitemap.ts` omits `lastModified` on static and collection routes and emits no `<image:image>` entries for product photography. Also check duplicate/thin collection pairs (`/lifestyle/` vs `/lifestyle/collection/`). | `/sitemap.xml`, collection routes | **High** | Derive real `lastModified` dates from `products`, include product photo `images` entries in `sitemap.xml`, and ensure `/lifestyle/` vs `/lifestyle/collection/` (and Beauty equivalents) have unique titles, descriptions, and distinct editorial vs listing roles. | Implemented & Verified |
| SEO-07 | Utility route `/product/` (client-side WooCommerce fallback shell) is not marked `noindex, nofollow`. | `/product/` | **High** | Explicitly set `robots: { index: false, follow: false }` on `/product/` metadata. | Implemented & Verified |
| SEO-08 | `openGraph` and `twitter` metadata lack consistent `locale`, `image` alt on Twitter cards, explicit OG image dimensions where known, and canonical/meta fallbacks for short product descriptions (`39–53` chars on several items). | `/products/[slug]/`, all pages | **Medium** | Enrich `buildPageMetadata` with `locale: "en_IN"`, `twitter.images` object with `alt`, `keywords` internal fallback omitted from Google meta keywords reliance, and contextual product meta-description enrichment derived strictly from real product specs (`category`, `specifications`, `listedPrice`). | Implemented & Verified |
| SEO-09 | `shortDescription === detailedDescription` on all 19 products in `src/data/products.ts`, and `alt` text duplicates across 18 multi-image gallery sets (e.g., 7 identical `"product information image"` alts on `acne-patches-heart-star`). | `/products/[slug]/` | **Medium** | Disambiguate gallery `alt` text cleanly at render time in `ProductGallery` / `ProductDetailView` (preserving source image files and `prepare-catalogue.py` outputs), and enrich visible Product Details section with factual structured attributes (shelf, category, SKU, specs, use & ordering info). | Alt Disambiguation Implemented (Copy enrichment flagged as content task) |
| SEO-10 | Homepage `<h1>` wraps only an `<img alt="Lovy Bee" />` with no descriptive brand-offering text inside the heading or nearby lead summary for AEO/GEO extraction. | `/` | **Medium** | Add concise screen-reader semantic context inside `<h1>` (`Lovy Bee — Skin care & Beauty and Lifestyle`) without changing visual layout, plus concise factual AEO Q&A / brand summary on `/about/`, `/contact/`, and collection pages. | Implemented & Verified |
| SEO-11 | Domain identity ambiguity across repo files (`https://lovybee.com` in `site.ts`/`ci.yml`/`HOSTING-SECURITY.md` vs `@lovybee.co.in` Instagram handle & `hello@lovybee.co.in` comment). | Site-wide entity consistency | **High** | Keep `NEXT_PUBLIC_SITE_URL` default (`https://lovybee.com`) intact without breaking existing URLs; document exact canonical domain confirmation checklist in `docs/ENTITY_KNOWLEDGE_BASE.md` and `docs/SEO_CONFIGURATION.md`. | Flagged (Manual Decision) |
| SEO-12 | `privacy-policy/` and `terms/` display `"Draft for review"` eyebrow pill and lack visible update metadata/entity linkage. | `/privacy-policy/`, `/terms/` | **Medium** | Add `WebPage` JSON-LD and preserve honest `"Draft for review"` status until legal sign-off (never invent approval dates or policies). | Implemented & Documented |
| SEO-13 | `HomeHero` renders LCP hero image inside a `<picture>` with `fetchPriority="high"` for slide 0, and `StorefrontHome` / `CollectionStorefront` are client components. Confirm static pre-rendered HTML contains all headings, links, and text for crawlers without JS. | `/`, `/lifestyle/`, `/skin-care-beauty/` | **Medium** | Verify pre-rendered `out/*.html` output directly via automated `npm run seo:audit` script and ensure zero orphan routes. | Implemented & Verified |
| SEO-14 | No automated SEO audit, JSON-LD validator, duplicate metadata detector, broken-link check, or orphan-page detector exists in `package.json` or CI. | Tooling / CI | **Medium** | Add dependency-free Node scripts `scripts/seo-audit.mjs` (`npm run seo:audit`, `npm run seo:validate`) and `npm run seo:sitemap`, and wire validation into `.github/workflows/ci.yml`. | Implemented & Verified |
| SEO-15 | Missing analytics/Search Console verification env hooks (`NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, `NEXT_PUBLIC_BING_SITE_VERIFICATION`, optional `NEXT_PUBLIC_GA_MEASUREMENT_ID` gated cleanly). | Site-wide | **Low** | Wire verification meta tags in `layout.tsx` metadata cleanly only when env vars are provided (zero tracking scripts loaded by default), and document setup in `docs/SEO_CONFIGURATION.md`. | Implemented & Verified |
| SEO-16 | `src/components/CollectionStorefront.tsx`, `src/components/CollectionListing.tsx`, and `src/app/contact/page.tsx` can expose clearer factual direct answers (AEO/GEO) on how ordering works, product ranges, and custom 3D printing without keyword stuffing or fake FAQs. | `/`, `/about/`, `/contact/`, `/lifestyle/`, `/skin-care-beauty/` | **Medium** | Add concise, factual, collapsible or structured Q&A/summary blocks grounded strictly in confirmed brand/product data (zero invented shipping timelines or policies). | Implemented & Verified (`/about/`, `/contact/`) |
| SEO-17 | `src/app/not-found.tsx` and `src/app/global-error` lack explicit `noindex` / crawl hygiene notice (static Next.js `404.html` renders cleanly — verify `noindex` in `out/404.html`). | `/404.html` | **Low** | Verify `404.html` meta robots directive in `npm run seo:audit`. | Implemented & Verified |
| SEO-18 | `CollectionStorefront` uses `key` & `HomeHero` keeps `alt=""` on decorative thumbnail images inside text links; verify every meaningful standalone `<img>` has descriptive alt text, width/height where applicable, and zero duplicate alt text in gallery loops. | All pages | **Low** | Audit all rendered `<img>` tags in `out/*.html` via `scripts/seo-audit.mjs`. | Implemented & Verified |

---

## Routes Audited

| Route | Type | Intended Indexing | Notes |
|---|---|---|---|
| `/` | Static | Index, Follow | Editorial homepage + collections + featured + custom 3D CTA |
| `/shop/` | Static | Index, Follow | Full catalogue explorer |
| `/lifestyle/` | Static | Index, Follow | Lifestyle collection gallery opening |
| `/lifestyle/collection/` | Static | Index, Follow | Filterable Lifestyle collection listing |
| `/skin-care-beauty/` | Static | Index, Follow | Skin care & Beauty gallery opening |
| `/skin-care-beauty/collection/` | Static | Index, Follow | Filterable Skin care & Beauty listing |
| `/products/[slug]/` (19 pages) | SSG | Index, Follow | Individual product pages |
| `/about/` | Static | Index, Follow | Brand identity & collection overview |
| `/contact/` | Static | Index, Follow | Contact & custom 3D printing enquiry |
| `/privacy-policy/` | Static | Index, Follow | Privacy Policy (currently draft for legal review) |
| `/terms/` | Static | Index, Follow | Terms of Use (currently draft for legal review) |
| `/product/` | Static shell | Noindex, Nofollow | Dynamic WooCommerce staging shell |
| `/cart/` | Static utility | Noindex, Nofollow | Browser cart |
| `/checkout/` | Static utility | Noindex, Nofollow | Checkout handoff |
| `/account/` | Static utility | Noindex, Nofollow | Account overview |
| `/account/profile/` | Static utility | Noindex, Nofollow | Profile view |
| `/wishlist/` | Static utility | Noindex, Nofollow | Browser wishlist |
| `/404.html` | Static error | Noindex, Nofollow | Custom 404 page |
