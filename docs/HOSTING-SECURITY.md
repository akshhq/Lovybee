# Hosting security and commerce release gates

Use [the site-specific CloudPanel runbook](VPS.md) and [commerce gates](READINESS.md) for the current Node deployment.

## Pre-hosting review

Treat the optional WordPress shelves route as public. Expose only currently visible product IDs. Require exact allowed frontend origins, no ambient credentials, bounded responses and cache bypass on the CDN. Rate-limit upstream reads and schedule aggregation outside requests. Review the plugin on isolated staging. Never ship its source or tests in the storefront artifact. Keep the live-capture verifier on the merchant server and fail closed if order provenance is unknown.

Keep custom enquiries disconnected until the receiver validates fields and size, rate-limits abuse, checks origins, prevents mail-header injection and reports acceptance safely. Exclude message contents from analytics, URLs and error logs. Confirm authenticated sending, access controls, retention and deletion with the merchant.

- **Launch blocked.** The code has no approved live checkout mode. The domain, hosting environment, TLS, WordPress security, merchant access and provider behavior still need validation. Static scanner success is insufficient approval for publication.
- **Local checks.** Production and full dependency audits found zero known advisories at review. The build guard checks static paths, file signatures, source models, private intake fields, sample records and token patterns. Repeat on the exact artifact for every deployment. Pattern matching cannot guarantee absence of sensitive data.
- **Data boundaries.** The browser stores item identifiers, selected options and quantities. Never store address, payment or authentication details in that storage. The anonymous product adapter rejects foreign media and ambiguous SKUs. It fetches offers again before handoff. WooCommerce must independently validate stock, quantities, final charges and session ownership.
- **Remaining checks.** Verify exact CORS origins, hosted checkout cart replacement, order privacy, signed payment events, duplicate shipment protection, backup restoration and security headers on the real host. The optional contact endpoint is disabled in local and release builds. See [READINESS.md](READINESS.md) for separate exact staging and production URLs and server-side acceptance requirements.


Only a verified catalogue release may be uploaded until real merchant onboarding and staging acceptance. Only the disconnected release is eligible for a future public review after explicit approval.

- Run `npm ci`, `npm run lint`, `npm test`, `npm run build:release`. Do not publish `npm run build:local`. Keep test and production domains and databases distinct, use HTTPS and access-controlled staging.
- Once a host is approved, configure these controls outside the static export. Disable directory listings; 404 status and document; redirect HTTP to HTTPS (verify certificates first); HSTS after successful HTTPS validation (do not include unrelated subdomains); X-Content-Type-Options: nosniff; Referrer-Policy: strict-origin-when-cross-origin; X-Frame-Options: DENY; Permissions-Policy: camera=(), microphone=(), geolocation=(). Test Content-Security-Policy in report-only first: allow only required same-origin assets and explicitly approved provider origins, account for Next.js inline bootstrap and generated style attributes. Do not claim enforceable CSP until verified on actual hosting.
- Cache hashed /_next/static files with immutable cache; HTML no-cache; mutable media short TTL and ETag. Verify headers, deep links and 404 response on staging. Keep private backups outside document root.
- WooCommerce: client-approved SKUs, prices and stock; minimal plugins, updates and rollback / restore; unique least-privilege staff roles, MFA, HTTPS, protected wp-admin and rate-limited login/reset, explicit guest checkout and verified account ownership, secure cookies and server-side capability checks.
- Razorpay: use official plugin on Woo, keys only within server/provider configuration. Server computes amounts; verify captured payment with provider and signed webhooks, check exact order, currency and amount, protect against duplicate/replayed events and delayed capture. Never fulfill based on redirect or browser success. Test cancellation, failure, capture, retry, refunds, duplicate and out-of-order events in test mode.
- ShipKia: advertised WooCommerce integration; verify the actual merchant connector, only eligible paid orders; no automatic live label or pickup in staging. Prevent duplicate shipments, validate signature/status where supported, restrict tracking to customer/order authorization, log redacted events, test returns, failed sync and reconciliation.
- No private CAD/STL/GLB source in web root. Rendered 360-degree frames only after client approval. No personal information in JS, browser demo fixtures or logs.
- No contact form until actual endpoint is validated for server-side spam/rate limiting, validation, authorization (if needed), data minimization, consent and retention. Client approves policies/product claims and eligibility, contact and delivery details. Restrict tobacco-associated accessory listing until merchant/carrier/gateway eligibility confirmed.
- Back up database/files, run restore test, establish alerting and security patch schedule. Confirm payment and order data can't be read by another account.
- Production release requires merchant approval and a complete test order on actual provider staging; public noindex is not access control.
