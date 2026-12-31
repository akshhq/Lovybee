# Local verification record

## Search visibility pass · 31 December 2026

The verified public baseline predates this pass. The revised build remains local, disconnected and noindex. No domain, proxy, account, checkout or search submission changed. Use [SEO](SEO.md) for the current architecture and [SEO launch](SEO-LAUNCH.md) for owner actions.

| Check | Evidence |
| --- | --- |
| Baseline | Private archive of matched Node inputs and output, checksum rechecked. Exact server archive and process settings remain owner checks. |
| Tooling | npm ci, typecheck, ESLint, 74 Node tests and PHP syntax plus all four offline PHP suites passed. The targeted js-yaml lock update to 4.3.3 cleared the full npm audit. ESLint 9 lifecycle warning remains. |
| Server | `npm run build:release` passed. Verified 42 routes, one error page, status and query redirects on loopback, health, private caching and noindex. Checked 245 browser files and responses and 79 structured-data blocks. No API keys. |
| Responsive checks | Local Chrome at 320, 390, 430, 768, 1024, 1366 and 1440 CSS pixels, including touch emulation and reduced motion. All 42 routes per width passed link, overflow, asset and console checks. 175 axe scans reported no violations. This does not cover every assistive device. |
| Content | 19 product names, descriptions, available SKU text and first photos matched JSON-LD. FAQ answers matched HTML. Breadcrumb paths resolved. No disconnected Offer, review or aggregate. Chrome with scripting disabled found all 33 discovery pages. |
| Sitemap | Zero entries in the closed build. Separately serialized the projected catalogue in memory, parsed XML and resolved all 33 paths and 41 image references locally. No crawler submission. |
| Woo rehearsal | Seven intercepted staging widths passed with synthetic variations, changed prices, stock, persistence, checkout link, offline and retry. Rebuilt disconnected afterward. The private Merchant command refused export. No live feed, payment, shipping or order was tested. |
| Public edge | Both www variants passed the two-parameter check. The HTTP apex duplicated the query. The HTTPS apex returned 200. Store homepage supplied noindex. Retest after an approved site-only fix. |

### Local performance on the disconnected release

Unthrottled local Chrome on loopback during automated checks. Each row is one sample with an interaction. The last metric is a recorded event duration. Real INP and field Core Web Vitals remain unverified.

| Route | Width | LCP ms | CLS | Event ms |
| --- | ---: | ---: | ---: | ---: |
| Home | 390 | 384 | 0.00024 | 48 |
| Shop | 390 | 888 | 0.00036 | 40 |
| Acne patches guide | 390 | 140 | 0.02154 | 24 |
| Blue Spiral Vase | 390 | 312 | 0.01115 | 24 |
| Home | 1440 | 268 | 0.00104 | 40 |
| Shop | 1440 | 276 | 0.00032 | 48 |
| Acne patches guide | 1440 | 200 | 0.00158 | 24 |
| Blue Spiral Vase | 1440 | 176 | 0.01074 | 24 |

External validators, owner verification, field data and live merchant checks remain pending. No approved turntable frames were supplied. Preserve existing conditional 360° support.

## Earlier migration rehearsal

This is a local Windows rehearsal on Node 24.14.1 / npm 11.11.0 with Next.js 16.4.6. The Git migration remains uncommitted. No Linux server, merchant account, live API, public host, payment method, DNS record or pickup was changed or tested. All providers remain unconfigured. No key material was requested or generated.

## What ran

| Local check | Observed evidence |
|---|---|
| Dependency installation and audit | Clean npm ci. Updated the vulnerable development-only minimatch dependency and related lock entries. The subsequent npm audit reported zero known vulnerabilities. npm warns about the legacy ESLint 9 support lifecycle. Plan a separate compatible tooling upgrade. |
| Code quality | TypeScript, ESLint and 67 automated Node tests passed. Snapshot validation covers 19 visible listings, SKU continuity and omission of Woo offer data from discovery snapshots. |
| Production process | Build and start on a loopback port with an isolated production-only dependency install. Checked health, direct links, shop, canonical www redirect with query, private checkout caching and noindex. The nested Windows rehearsal directory caused a workspace-root warning. The Linux release lives outside its source checkout. |
| HTTP and SEO | 36 storefront routes, missing-page response, health and discovery endpoints. SEO validated 37 HTML responses including 404, 30 sitemap URLs and 67 JSON-LD blocks. Checked old collection redirects, absent private paths, security headers and browser assets. |
| Responsive and accessibility | Chrome at 320, 390, 430, 768, 1024, 1366 and 1440 CSS pixels. All 36 routes per width with no horizontal overflow or broken internal paths in the automated check. 19 axe scans per width, 133 total, no violations reported. Touch and reduced motion were emulated. This is not a physical device or complete assistive-technology audit. |
| Storefront behavior | Navigation, gallery, photo controls, linked options, search, filters, wishlist persistence, quantity changes, Buy Now, cart review, disabled payment and enquiry validation passed. Existing turntable support retained. No approved frame set available for live 360-degree validation. |
| Synthetic staging | Intercepted Store API, variation, checkout link, contact and account responses at all seven widths. Checked failure, offline, changed price, missing stock, coupon, retry and stored selections. Expected network errors occurred while forcing offline mode. No requests reached a provider. |
| PHP CLI | Syntax checked the extension and test files. Passed the offline payment/fulfilment contract scenarios, contact deduplication, sales exclusions, guard and synthetic dispatch reservation tests. These tests do not run WordPress or MySQL. |
| Release protection | Checked 238 public files and HTTP responses, credential patterns in Git candidates and compiled application code. Tested invalid port rejection. Shell syntax checked with Git Bash and workflow YAML parsed. Pattern scans cannot guarantee absence of secrets. |

The 36 customer-facing routes exclude the private health check and error response. The export-era count used a different route inventory. The test scripts now launch the actual Next server. Reproduce with the [README](../README.md) and [staging procedure](READINESS.md).

## Performance sample

Local unthrottled Chrome with JavaScript and fresh page loads. LCP is milliseconds, transfer is the resource timing sum rounded to kB. These are single-run checks for gross regressions, not field measurements, a production benchmark or Lighthouse scores.

| Page | Width | LCP | CLS | kB |
|---|---:|---:|---:|---:|
| Home | 390 | 332 | 0.00024 | 942 |
| All Products | 390 | 280 | 0.00036 | 801 |
| Blue lamp | 390 | 240 | 0 | 1,024 |
| Home | 1440 | 580 | 0.00096 | 1,425 |
| All Products | 1440 | 336 | 0.00033 | 1,284 |
| Blue lamp | 1440 | 256 | 0.01080 | 1,140 |

No-JavaScript checks found public shelves, category grids and all 19 product headings and main images. Verify real mobile networks, compression, INP, cache hits, CPU, memory and disk during staging before choosing service limits.

## Unverified release gates

- [ ] Review and commit the migration, run the Ubuntu workflow, verify its artifact checksum and rehearse activation, rollback, reboot and log limits as the isolated site user.
- [ ] Validate DNS, HTTPS renewal, site-specific vhosts, access controls, secrets handling, real rate limits, monitoring, authorized backups and a full isolated restore.
- [ ] Confirm commercial changes, eligible items, stock, dimensions, tax, shipping charges, policies and actual WooCommerce API fields. Test the exact installed checkout-link implementation and existing Woo sessions.
- [ ] Prove official Razorpay Test Mode and refund events, reconciliation, restricted accounts, mail sink and ShipKia sandbox duplicate prevention. No live capture adapter, mail acceptor or courier connector is active.
- [ ] Obtain launch, payment, fulfilment and indexing approvals independently. Review the [operator guide](VPS.md) before touching any host.
