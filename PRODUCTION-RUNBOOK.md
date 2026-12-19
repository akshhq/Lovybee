# LovyBee Path 1 — Production Runbook

**Project:** `D:\Clg\Client Work\LovyBee` (not LovyBee Redesign)  
**Use this file:** Start here when resuming development. Work through the phases in order. This is a build checklist, not a record of tests already passed.

> First-meeting draft: Neither option is selected or approved yet. Confirm the design direction, exact launch listings and variants, account owners and provider fees, delivery rules, and scope in writing before buying services, going live or accepting real orders.

## First-client-meeting and testing gates

- [ ] At the first client meeting, show Home, one collection and one product page. Approve a design direction, final listing/SKU/variant/pack list, first products for ads, and which 3D items receive the optional image-only preview.
- [ ] Have Akshat choose one agreement. Confirm client-owned domain, store, gateway and courier access; direct provider fees; two sample shipping rates; policies; notifications; maintenance allowance; and launch milestones. Do not treat these working files as signed consent.
- [ ] Before the meeting or approval: local preview, checks and mock/staging work only. After provider test access is supplied: run one real product through a test-mode checkout, confirmed payment, stock update, courier sync and private tracking. No real charge, live pickup, DNS change or release without approval.

**Build vs. runtime:** Server Planet serves static build files. Uploading the release does not call any API. After a visitor opens LovyBee, browser JavaScript calls only the public Shopify Storefront API for live product data and cart actions. Data fetched only at build time stays fixed until the next build; render current price and availability in the browser and let Shopify validate the final total at checkout. Configure Razorpay in Shopify checkout and Shiprocket via the approved store integration; keep all private credentials out of the static build.

## 1. Keep the current frontend; replace the commerce layer

- The existing draft is **Next.js App Router + React + TypeScript/TSX + Tailwind CSS**, with Motion for animations. It builds to static HTML and assets in `out/` through `output: "export"`. The production frontend does not need a Node process in this mode.
- Keep the homepage, two collection layouts, catalogue filters, product gallery and variant UI where approved. The draft has 14 local catalogue entries in `src/data/products.ts` and marketplace buttons in `src/components/ProductDetailView.tsx`; it does **not** yet have an integrated cart, checkout, payments or tracking.
- **Target:** your coded frontend on **Server Planet** → **Shopify** Storefront API for live catalogue/cart and hosted checkout → **Razorpay** as the configured gateway → **Shiprocket** connector for shipping. Do not buy a second host or build an order database or owner admin panel for Path 1. Use the existing provider dashboards.
- The browser normally talks directly only to Shopify's **public Storefront API**. Razorpay is configured in Shopify checkout and Shiprocket consumes store orders through its connector. Do not add direct private calls on product pages. Use Shopify's private order-status link or the carrier's tracking link at launch. A bespoke tracking page needing private API access is a separate implementation check: use a private server-side function on the same Server Planet plan only if verified compatible; otherwise retain the hosted links.

| System | Source of truth | Who operates it |
|---|---|---|
| Server Planet | Public storefront files, HTTPS and deployment | AkshHQ deploys; LovyBee owns authorised hosting/domain access |
| Shopify | Catalogue, variants, prices, inventory, cart totals, customer/order records | Akshat maintains store records; no duplicate local database |
| Razorpay | Payment confirmation, refunds and settlement records | Akshat owns the merchant account; Shopify receives verified payment status |
| Shiprocket | Shipment, label, pickup and delivery status | Akshat packs and approves pickup; carrier delivers |

## 2. Before writing integration code

- [ ] Approve the design direction, launch catalogue (up to 32 existing, client-approved listings), exact variants/SKUs, photos and the first advertised products. Ask for actual stock, price and pack sizes.
- [ ] Get invited to client-owned Shopify, Razorpay, Shiprocket, domain and hosting accounts with the minimum permissions needed. Use individual accounts and MFA, not shared passwords. Confirm Razorpay onboarding/approval and that Shopify, Razorpay and Shiprocket work together for LovyBee's actual accounts and plan.
- [ ] Agree shipping PIN codes, rates, package sizes, fulfilment time, return/cancellation policy and who handles support/refunds. Start prepaid and require Akshat's pickup approval unless the client agrees otherwise. Get approvals for domain sender and publishing.
- [ ] Work on a separate branch from the draft. Review Git status and preserve existing local work; don't reset the lockfile or publish contract/reference files. Keep a known-good release. Use test accounts/orders before any live charge or dispatch.

## 3. First milestone: one real multi-colour lamp

- [ ] Add the lamp and at least two real variants to Shopify. Map the existing LovyBee product URL to the correct Shopify handle and each option to its **variant ID**, not its label or a guessed SKU.
- [ ] Add a typed Shopify data layer. Read prices, images, variants and availability from the store. Keep editorial labels and layout local if useful, but never silently fall back to sample prices or stock. Handle loading, sold-out/unavailable variants and API failures; block purchasing when the live state cannot be verified.
- [ ] Keep the existing variant UI, connect the selected ID and quantity to Shopify's cart, display the returned total, and send the customer to the legitimate Shopify checkout URL. Shopify validates prices, inventory, quantity, shipping, taxes and discounts. The browser's totals are not authoritative; don't calculate a payable total or mark an order paid in frontend code.
- [ ] Verify a test payment in Shopify/Razorpay, confirm the order and stock update, and ensure only eligible confirmed prepaid orders enter dispatch. Configure Shiprocket order sync and test tracking, labels and the pickup workflow without booking a live pickup unless approved.
- [ ] Leave guest checkout available. Capture email, phone and delivery address only as needed at hosted checkout; Akshat sees them in Shopify. No separate customer login required. If optional repeat-buyer accounts are requested, prefer Shopify-hosted accounts before pricing branded account screens.
- [ ] Test one order end to end before migrating the other products. If the standard gateway or courier integration doesn't work, stop and confirm an alternative or revised scope rather than building around it silently.

## 4. Security and privacy checklist

- [ ] In the browser use only public Storefront credentials or tokenless access where supported. Never expose Shopify Admin/private tokens, Razorpay key secrets, Shiprocket credentials, webhook secrets, or SMTP credentials. Treat everything prefixed `NEXT_PUBLIC_` as public. Use explicit placeholders in `.env.example`; exclude real env files, exports and personal data from Git, builds and chat. If a credential leaks, revoke or rotate it and check logs.
- [ ] Deploy only the clean static output, not the repository, `.git`, environment files, local databases or private reference documents. Use a separate LovyBee cPanel account, MFA, restricted deploy access and HTTPS; redirect HTTP to HTTPS and avoid mixed content. Limit third-party scripts; use provider checkout instead of loading payment code on product pages.
- [ ] Keep the checkout handoff on the provider's legitimate HTTPS URL. Use trusted provider data and normal output escaping; avoid rendering unsanitised merchant HTML. Review dependencies and lockfiles, apply supported updates, and test after updates. Configure security headers where the host permits; test any Content Security Policy against approved Shopify requests and image sources before enforcing it.
- [ ] Prefer the provider order-status link. If custom tracking is approved, validate access to that exact order server-side or use a private expiring link, return only shipment status, and never allow public order-number-only lookup. Keep private credentials server-side and don't expose names, addresses, emails or full order payloads in tracking links, analytics or logs.
- [ ] Prefer native payment and courier callbacks. If a webhook receiver is explicitly needed, use the provider's official verification flow on the raw request, confirm the matching order, currency and amount before state changes, and handle duplicate events so they cannot create duplicate shipments or emails. Reconcile from the provider dashboard if sync fails; never infer paid status from a browser redirect.
- [ ] Only approved staff should see order details; keep fulfilment exports restricted and honor LovyBee's approved privacy/retention settings. Use authenticated LovyBee email for order notifications. Send a delivery estimate only when reliable; send delivered updates only from a confirmed carrier event. Avoid duplicate notices and keep marketing opt-in separate from order emails.

## 5. Finish the catalogue and launch

- [ ] Migrate approved products once the lamp passes. Keep direct product URLs useful for ads; replace or clearly distinguish marketplace buttons so customers know where they are buying. For static export, ensure new product routes are built when the catalogue grows; avoid using build-time prices or stock as current checkout data.
- [ ] On staging, run the repo's lint, typecheck, tests and build. Confirm mobile product pages, variants and checkout before spending money on ads. The ad account, conversion tracking and product feed are not part of this launch unless separately agreed.
- [ ] Verify the release on Server Planet: preview first, upload only `out/`, confirm asset paths work on the custom domain, and check HTTPS, canonical URLs, and old product links or redirects. Keep staging private or excluded from indexing; remove the production index block only after approval. Preserve email DNS when adjusting domain records.
- [ ] Pass these acceptance cases using your own test orders: correct variant/quantity and Shopify total; sold-out item; unsupported PIN code; accepted and failed payment; one verified paid order creates only one dispatch entry; confirmation and tracking arrive; customer A cannot see customer B's order; storefront contains no secrets and logs contain no customer payloads.
- [ ] Ask Akshat to try price/stock updates, paid-order review, labels, pickup, tracking and refund responsibilities. Keep a quick rollback to the last release. If checkout or order sync fails, pause the affected buying flow, reconcile paid orders before retrying, and don't re-dispatch without checking the existing shipment.

**Official starting points:** [Shopify Storefront API](https://shopify.dev/docs/api/storefront/latest) · [Shopify order tracking](https://help.shopify.com/en/manual/fulfillment/setup/order-status-page/order-tracking) · [Razorpay web checkout](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/) · [Shiprocket Shopify connector](https://support.shiprocket.in/support/solutions/articles/43000659886-how-do-i-integrate-shopify-as-a-channel-with-shiprocket-) · [Server Planet reseller hosting](https://www.serverplanet.in/reseller-hosting)
