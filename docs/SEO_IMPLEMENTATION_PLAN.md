> Historical reference. For the current Node storefront use [Search discovery](SEO.md) and [Owner activation](SEO-LAUNCH.md).

> Historical evidence. For the Node runtime, use [current verification](VERIFICATION.md) and [VPS guide](VPS.md).

> Historical reference. Use [current readiness gates](READINESS.md) and the [README](../README.md) for current behaviour, configuration and acceptance. Hosting and provider activation are deferred.

# Lovy Bee — SEO, AEO, GEO, LLMO & AIO Implementation Plan

Tracked execution checklist across all 16 phases. Only confirmed, factual product and brand information is used throughout.

## Phase 1 — Complete Website Audit
- [x] Inspect framework, routing, rendering mode (`output: "export"`, `trailingSlash: true`), and build guards (`scripts/build-mode.mjs`, `scripts/verify-static.mjs`).
- [x] Audit existing metadata (`src/app/layout.tsx`, `src/lib/seo.ts`, all page files).
- [x] Audit `robots.ts`, `sitemap.ts`, and `src/data/products.ts` (19 products, SKUs, descriptions, specs, `listedPrice`, image `alt` texts).
- [x] Identify `robots: noindex` global lock, duplicate homepage title, missing `@id` schema graph, missing `llms.txt`, and duplicate image alts.
- [x] Create `docs/SEO_AUDIT.md`.

## Phase 2 — Technical SEO Foundation
- [x] Add `NEXT_PUBLIC_ALLOW_INDEXING` control in `src/config/site.ts` and `scripts/build-mode.mjs` (`"1"` default on `release`, `"0"` on `local`/`staging`).
- [x] Upgrade `buildPageMetadata` in `src/lib/seo.ts` (absolute titles, `robots` directive per page, `openGraph.locale`, image alt/dimensions, Twitter card metadata, contextual product descriptions).
- [x] Fix homepage duplicate brand title (`title: { absolute: ... }`), fix duplicate `og:image:alt`, and mark `/product/` and `not-found.tsx` as `noindex, nofollow`.
- [x] Add optional Search Console / Bing verification meta tags in `src/app/layout.tsx` (env-gated, zero hardcoded IDs).
- [x] Upgrade `src/app/robots.ts` with environment-aware crawl control, explicit legitimate search & AI crawler access clarity, and disallow rules for utility/transactional routes.
- [x] Upgrade `src/app/sitemap.ts` with derived `lastModified` dates and product `<image:image>` sitemap entries.

## Phase 3 — Structured Data & Entity SEO
- [x] Implement reusable `@id`-linked JSON-LD graph builders in `src/lib/seo.ts`:
  - [x] `Organization` (`#organization`) with `alternateName`, `logo` (`ImageObject`), `sameAs`, `areaServed`, and `brand`.
  - [x] `WebSite` (`#website`) with `publisher` and `SearchAction` (`/shop/?q={search_term_string}`).
  - [x] `WebPage`, `AboutPage`, `ContactPage`, `CollectionPage`.
  - [x] `BreadcrumbList` across all sub-pages and product pages (matched to visible `collectionHref`).
  - [x] `ItemList` for homepage, shop, and collection listings.
  - [x] `Product` with `@id`, `brand`, `sku`/`mpn`, `category`, `image` (`ImageObject[]`), `additionalProperty`, `color`/`material` (when confirmed), and factual `Offer` (`listedPrice` in `INR`, zero invented `InStock` or ratings/reviews).
- [x] Create reusable `src/components/JsonLd.tsx` (with XSS-safe `<` escaping matching existing pattern).
- [x] Attach page-level structured data cleanly across `/`, `/shop/`, `/lifestyle/`, `/lifestyle/collection/`, `/skin-care-beauty/`, `/skin-care-beauty/collection/`, `/products/[slug]/`, `/about/`, `/contact/`, `/privacy-policy/`, `/terms/`.
- [x] Create `docs/STRUCTURED_DATA.md`.

## Phase 4 — Advanced On-Page SEO
- [x] Verify single semantic `<h1>` per route and add concise `sr-only` offering context inside homepage `HomeHero` `<h1>` without altering visual design.
- [x] Differentiate `/lifestyle/` vs `/lifestyle/collection/` and `/skin-care-beauty/` vs `/skin-care-beauty/collection/` titles, descriptions, and metadata.
- [x] Disambiguate repeated gallery image `alt` text cleanly in `ProductGallery` / `ProductDetailView` while keeping source assets untouched.
- [x] Verify internal linking across breadcrumbs, footer, collection pages, related products, and product type links (zero orphan indexable pages).

## Phase 5 — AEO (Answer Engine Optimization)
- [x] Add concise, factual `<details>` Q&A sections on `/about/` and `/contact/` grounded strictly in confirmed brand facts.
- [x] Add matching `FAQPage` JSON-LD on `/about/` and `/contact/` only (policy caveats documented in `docs/STRUCTURED_DATA.md`).

## Phase 6 — GEO (Generative Engine Optimization)
- [x] Ensure consistent entity descriptions for Lovy Bee, Skin care & Beauty, and Lifestyle across metadata, visible HTML, structured data, and `llms.txt`.
- [x] Enrich product meta descriptions using real attributes (`specifications`, `sku`, `listedPrice`, `category`).

## Phase 7 — LLMO (Large Language Model Optimization)
- [x] Create static `src/app/llms.txt/route.ts` (`/llms.txt`).
- [x] Create static `src/app/llms-full.txt/route.ts` (`/llms-full.txt`) summarizing brand identity, categories, policies, and all 19 real product entries.
- [x] Allow `llms.txt` and `llms-full.txt` in `scripts/verify-static.mjs` and verify links and formatting.
- [x] Review AI crawler policy in `robots.ts` and document search vs retrieval vs training crawler distinctions in `docs/SEO_CONFIGURATION.md`.

## Phase 8 — AIO (AI Search & Discovery Optimization)
- [x] Identify terminology/entity ambiguities (`lovybee.com` vs `@lovybee.co.in`, legacy collection names, `listedPrice` vs live stock, missing SKUs on 3 lamps).
- [x] Create `docs/ENTITY_KNOWLEDGE_BASE.md`.

## Phase 9 — E-E-A-T & Trust Architecture
- [x] Surface honest brand identity, official Instagram channel, transparent marketplace/checkout status, and `"Draft for review"` legal transparency (no fabricated awards, credentials, reviews, or dates).
- [x] Add concise brand Q&A on `/about/` and clear enquiry guidance on `/contact/`.

## Phase 10–12 — Performance, Core Web Vitals, Mobile & Accessibility
- [x] Preserve self-hosted `@fontsource` fonts, `fetchPriority="high"` on LCP hero slide 0, lazy-loading below fold, static HTML pre-rendering, and zero unnecessary dependencies.
- [x] Confirm `html lang="en"`, viewport, skip link, semantic landmarks, and zero broken images in `out/` (live Lighthouse/CWV deferred to post-deploy production URLs).
- [x] Document regional (`en_IN`, `INR`, India) positioning without inventing fake `LocalBusiness` street addresses or doorway pages.

## Phase 13 — Analytics & Search Monitoring Readiness
- [x] Add env-gated Google Search Console & Bing Webmaster verification tags (no third-party scripts loaded unconfigured).
- [x] Document manual setup steps in `docs/SEO_CONFIGURATION.md`.

## Phase 14 — SEO Automation & Maintainability
- [x] Create `scripts/seo-audit.mjs` covering: unique titles, unique descriptions, single H1, canonical URLs, robots directives, JSON-LD parsing, `sitemap.xml` / `robots.txt` / `llms.txt` consistency, internal link checks, orphan page detection, image `alt` checks, and `404` robots checks.
- [x] Add `npm run seo:audit`, `npm run seo:validate`, and `npm run seo:sitemap` scripts to `package.json`.
- [x] Update `.github/workflows/ci.yml` to run `npm run seo:validate` and verify `llms.txt` / `llms-full.txt`.

## Phase 15–16 — Testing, Validation & Final Documentation
- [x] Run `npm run typecheck`, `npm run lint`, `npm test` (`56/56`), `NEXT_PUBLIC_ALLOW_INDEXING=0 npm run build`, `npm run build:release`, `npm run seo:validate`, `npm run seo:audit`, and `npm run seo:sitemap`.
- [ ] Run live-domain checks (Google Rich Results Test, Schema Markup Validator, PageSpeed Insights / Lighthouse, Search Console) after deployment (manual external step).
- [x] Create `docs/SEO_CONFIGURATION.md`, `docs/STRUCTURED_DATA.md`, `docs/ENTITY_KNOWLEDGE_BASE.md`, and `docs/SEO_VALIDATION_REPORT.md`.
- [x] Update all checkboxes in `docs/SEO_IMPLEMENTATION_PLAN.md` and statuses in `docs/SEO_AUDIT.md`.
