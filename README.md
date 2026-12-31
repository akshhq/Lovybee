# LovyBee storefront

[Search and catalogue discovery](docs/SEO.md) · [Owner launch checklist](docs/SEO-LAUNCH.md) · [Keyword and content map](docs/SEO-KEYWORDS.md)

Next.js 16 and React on Node 24 LTS, behind the LovyBee CloudPanel reverse proxy. WooCommerce runs under a separate WordPress site user. This repository prepares a move to Ubuntu 24.04. No server or domain changes are part of this review.

**Start with the [VPS guide](docs/VPS.md), [commerce gates](docs/READINESS.md) and [local evidence](docs/VERIFICATION.md).** For catalogue-only search use the [manual catalogue release](docs/VPS.md#2-obtain-a-reviewed-release). It exposes 33 public URLs without connecting WooCommerce. The disconnected, non-indexed release remains the default. Checkout only reviews selections. There are no live payments, authenticated accounts, shipment creation, indexing or automatic contact delivery in this build.

The December workbook has 21 rows. The local catalogue contains 19 separate listings, 12 in Lifestyle and 7 in Skin care & Beauty. Two records are withheld. Clean photos lead the galleries. Related choices link to distinct listings until grouping is approved. 17 supplied prices support cart estimates and stock remains unconfirmed. The three campaign scenes combine current catalogue photos with a new studio backdrop. Confirm artwork and catalogue rights before commercial launch.

## Storefront experience

- **Skin care & Beauty** uses a muted berry accent with soft blush and lilac. The collection has 2 Acne Patches listings and 5 Korean Nails listings.
- **Lifestyle** uses warm bronze, soft amber and espresso. The collection has 3 Lamps, 3 Gaming Accessories, 4 Idols and 2 Home Décor listings.
- Shop by Category puts all populated categories in a single responsive grid. On desktop, hover or focus a collection link to see its categories. Click the label or chevron to open the collection. Navigation, breadcrumbs, filters and shortcuts use the same category slugs. Empty categories stay hidden. Idols have their own `/lifestyle/collection/?subcategory=idols` listing. The old `?subcategory=home-decor&group=idols` link still works.
- The full-width slider pairs lifestyle items with beauty products. Responsive WebPs, the separate wordmark and “Love your skin. Be your best” adapt to mobile, tablet and desktop. Touch, arrow keys and reduced motion are supported.
- Shared curved collection galleries with flat reduced motion, filtered listings with linkable filters, and a photo-first product layout. The gallery sits left on desktop and above the details on phones.
- Editorial selections use Curated Picks. Fresh Arrivals requires a separate list of eligible WooCommerce IDs. Reviews stay hidden until permission, redaction and transcripts are complete.
- Product discovery through search and filters, individual product galleries and variant selection.
- A persistent local cart and wishlist, with quantity controls, move to cart, line totals and a separate Buy Now review. Checkout and account access require approved WooCommerce configuration.
- Custom product enquiry experience and an image-only 360-degree preview approach for approved assets, without distributing original printable geometry.
- Optimized WebP product imagery, deliberate responsive typography and layout, metadata and accessible navigation.

## Local verification

Use Node 24 and npm from the repository root. Use Chrome and Python with Playwright installed for the browser checks. Install PHP CLI for the optional Woo extensions. Use a free unprivileged local port. PowerShell example:

```powershell
npm ci
npm run lint
npm run typecheck
npm test
npm audit
npm run snapshot
npm run build:release
npm run test:browser
npm run test:performance
$env:PORT = '3100'
npm start
```

The last command runs until stopped. The Next CLI listens only on 127.0.0.1. Open the chosen port locally and check /api/health/. Use npm run dev only for development. The build itself launches a short-lived production server, verifies headers, status codes, redirects, assets and SEO, then stops it. npm run check:server repeats this test. .next/lovybee-http holds measured responses for local analysis only. Never serve that directory or a leftover out/ directory. The Linux artifact uses a separate allowlist.

Run the PHP files ending in -test.php from woocommerce with PHP CLI. Use npm run build:staging only as described in [readiness](docs/READINESS.md). Rebuild the disconnected release last. npm run build:production requires approved Woo data and separate domain and checkout gates. Keep the server environment free of Woo, Razorpay, mail and courier secrets. Do not upload private documents, backups or source models.
