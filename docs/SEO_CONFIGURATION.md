# Lovy Bee — SEO, Crawler & Analytics Configuration

Reference for environment variables, build modes, indexing controls, crawler policies, and manual external integrations.

## 1. Environment Variables

All SEO variables are read at **build time** (Next.js static export `output: "export"`).

| Variable | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://lovybee.com` | Canonical origin used for `<link rel="canonical">`, Open Graph URLs, JSON-LD `@id` references, `sitemap.xml`, `robots.txt`, `llms.txt`, and `llms-full.txt`. No trailing slash. |
| `NEXT_PUBLIC_ALLOW_INDEXING` | `"1"` on `build:release` (unless explicitly set), `"0"` on `build:local` and `build:staging` | Controls `<meta name="robots">` (`index, follow` vs `noindex, nofollow`) and `robots.txt` (`Allow: /` vs `Disallow: /`). |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | `""` | Optional Google Search Console HTML verification meta token (`<meta name="google-site-verification">`). Rendered only when set. |
| `NEXT_PUBLIC_BING_SITE_VERIFICATION` | `""` | Optional Bing Webmaster Tools token (`<meta name="msvalidate.01">`). Rendered only when set. |
| `NEXT_PUBLIC_BASE_PATH` | `""` | Optional subpath prefix (for example `/Lovybee`). Checked by `scripts/verify-static.mjs` and `scripts/seo-audit.mjs`. |
| `NEXT_PUBLIC_CONTACT_FORM_ENDPOINT` | `""` | Optional static-safe enquiry form endpoint (unrelated to indexing, kept clean in CI). |

## 2. Build Modes & Indexing Safety

Defined in `scripts/build-mode.mjs`:

- `npm run build:release` — Sets `NEXT_PUBLIC_ALLOW_INDEXING=1` (unless overridden in the environment) and runs `scripts/verify-static.mjs`. Exports `index, follow` on public pages, `noindex, nofollow` on transactional/utility pages, and full crawler access rules in `robots.txt`.
- `npm run build:staging` — Forces `NEXT_PUBLIC_ALLOW_INDEXING=0`. Exports `noindex, nofollow` across all pages and `Disallow: /` in `robots.txt`.
- `npm run build:local` — Forces `NEXT_PUBLIC_ALLOW_INDEXING=0` for safe local previews.

> **Important:** `robots.txt` is not an access control mechanism. Sensitive or non-public routes should remain protected at the hosting layer and carry `noindex, nofollow` headers/meta tags.

## 3. URL & Canonical Architecture

- **Lowercase, hyphen-separated slugs** across all routes and products.
- **Consistent trailing slashes** (`trailingSlash: true` in `next.config.ts`).
- **Absolute canonicals** generated via `buildCanonicalUrl(path)` in `src/lib/seo.ts`.
- **Utility / transactional routes always excluded from indexing and sitemap:**
  - `/cart/`
  - `/checkout/`
  - `/account/`
  - `/account/profile/`
  - `/wishlist/`
  - `/product/` (client-side WooCommerce fallback shell)
  - `/404.html`, `/404/`, `/_not-found/`
- **Host-level HTTP → HTTPS and www/non-www redirects:** configure at Hostinger / CDN / Cloudflare level so only one production origin resolves with HTTP `200`.

## 4. Crawler Policy (`src/app/robots.ts`)

When `siteConfig.allowIndexing === true`:

- Allows crawling of public content (`/`) and essential static assets (`/_next/static/`, `/images/`).
- Disallows transactional/utility paths: `/cart/`, `/checkout/`, `/account/`, `/wishlist/`, `/product/`.
- Explicitly declares rules for search indexing, user-triggered retrieval, and model-discovery crawlers:
  - **Search indexing:** `Googlebot`, `Bingbot`, `Applebot`
  - **Search / user retrieval:** `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`
  - **Model / AI crawlers:** `GPTBot`, `ClaudeBot`
- References `Sitemap: <siteUrl>/sitemap.xml`.

When `siteConfig.allowIndexing === false`:

- Emits `User-Agent: *` with `Disallow: /`.

## 5. LLM Discovery Files

- `/llms.txt` (`src/app/llms.txt/route.ts`) — Concise Markdown overview of brand identity, ordering constraints, collections, key pages, and all visible products.
- `/llms-full.txt` (`src/app/llms-full.txt/route.ts`) — Expanded plain-text catalogue reference including specifications and availability caveats.
- Both files are static (`export const dynamic = "force-static"`), derived from centralized configs/data, and whitelisted in `scripts/verify-static.mjs`.
- Treat `/llms.txt` and `/llms-full.txt` as experimental discovery aids — they are not established ranking factors and do not guarantee ingestion or citation.

## 6. External Integrations (Manual Setup Required)

No analytics tags or tracking pixels are loaded by default. To complete production monitoring:

1. **Canonical Domain Confirmation:** Confirm whether production will serve on `https://lovybee.com` (current default) or `https://lovybee.co.in` (matches `@lovybee.co.in`). Set `NEXT_PUBLIC_SITE_URL` accordingly before rebuilding.
2. **Google Search Console:** Verify ownership via DNS TXT record (recommended) or `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, then submit `<siteUrl>/sitemap.xml`.
3. **Bing Webmaster Tools:** Verify via DNS, Search Console import, or `NEXT_PUBLIC_BING_SITE_VERIFICATION`, then submit `<siteUrl>/sitemap.xml`.
4. **Google Analytics 4 / Microsoft Clarity (optional):** Add only after Privacy Policy legal sign-off and with any required consent banner. Track organic landing pages, product views, contact enquiries, and outbound marketplace clicks.
5. **Post-Deploy Checks:** Run Google Rich Results Test, Schema Markup Validator, and PageSpeed Insights / Lighthouse against the live HTTPS production URLs.

## 7. Automated Commands

```bash
npm run seo:audit     # Full audit of out/ (titles, descriptions, H1, canonicals, robots, JSON-LD, links, alts, llms.txt)
npm run seo:validate  # Strict CI gate (same checks, fails build on errors)
npm run seo:sitemap   # Prints sitemap URL count, lastmod coverage, and image references
```
