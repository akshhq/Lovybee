# Lovy Bee — Static Commercial Product Catalogue Design Document

**Date:** 2026-11-29
**Status:** Approved by user ("Proceed with Option 1 — Modular Storefront Only")
**Target Stack:** Next.js 15/16 (App Router, TypeScript), Tailwind CSS, Motion (`motion/react`), Lucide React, Static Export (`output: "export"`)

---

## 1. Intent, Goals, Non-Goals & Anti-Goals

### Intent & Why
Lovy Bee (`@lovybee.co.in`) is an independent Indian D2C product brand spanning two distinct product lines:
1. **3D Creations** — sculptural 3D-printed ambient lamps, gaming controller stands, automotive wall décor, and functional creator/lifestyle prints.
2. **Beauty & Lifestyle** — hydrocolloid acne patches and playful carry-everywhere lip balm/eyeliner holder & mini storage keychains.

The storefront serves as Lovy Bee's official digital brand home: establishing trust, showcasing curated photography and product detail, and routing purchase intent cleanly to official **Amazon** and **Flipkart** listings.

### Goals
- Deliver a production-ready, zero-backend static website (`out/`) compatible identically with **Hostinger shared hosting (`public_html/`)** and **Vercel** without code modifications.
- Unify Lovy Bee's two worlds under one cohesive brand system while giving **Beauty & Lifestyle** (blush pink / pastel lavender / deep burgundy) and **3D Creations** (warm ivory / stone / brushed bronze-charcoal) dedicated collection storefronts and CSS-variable themes.
- Provide full client-side catalogue discovery: search, category/subcategory filters, sorting, collapsible mobile filters, product variants, lightbox/swipeable galleries, and dynamic marketplace purchase buttons.
- Maintain centralized, developer-editable TypeScript/JSON configuration files so adding or updating products, images, themes, announcements, or marketplace URLs requires only a data edit and rebuild.
- Automate TypeScript, lint, static build validation, and Hostinger deployment via GitHub Actions.

### Non-Goals & Anti-Goals (Strictly Excluded)
- **No** shopping cart, checkout flow, payment gateway, customer login/registration, order/shipping tracking, or inventory system.
- **No** backend server, Node.js runtime requirement in production, Next.js Middleware, Server Actions, API routes, database, or admin dashboard.
- **No** fake reviews, ratings, testimonials, artificial discounts, unverified specs, stock photos, or placeholder Amazon/Flipkart URLs disguised as live purchase links.
- **No** simulated "message sent" contact form submissions when no real submission endpoint is configured.

---

## 2. Approaches Considered & Chosen Architecture

1. **Option 1 — Modular Static-First Storefront (Chosen):** Next.js App Router with `output: "export"`, `trailingSlash: true`, `images: { unoptimized: true }`, pre-optimized local `.webp` assets in `public/images/`, CSS custom property themes, and centralized typed config (`src/config/*` + `src/data/*`). Zero server dependencies; works natively on Hostinger `public_html` and Vercel.
2. **Option 2 — Full-Stack Next.js + Supabase Admin (Rejected):** Requires external DB/Auth/Storage credentials and dynamic server features incompatible with simple static shared hosting.
3. **Option 3 — Local JSON Dev-Admin Hybrid (Rejected):** Local filesystem writes do not persist on static shared hosting or Vercel.

---

## 3. Brand Identity, Visual System & Dual-Theme Tokens

Derived directly from `logo.jpg` (`LovyBêe™ — LOVE YOUR SKIN. BE YOUR BEST.`) and `prompt.md`, blending Dot & Key's playful product-centric vibrancy, Foxtale's editorial contrast, Plum's expressive warmth, Aqualogica's collection-specific colour coding, and Minimalist's structured product clarity:

### Typography
- **Display Headings:** `Fraunces` (editorial serif matching the refined curves of the `LovyBêe` wordmark) via `next/font/google`.
- **UI & Body:** `Plus Jakarta Sans` (warm, rounded modern geometric sans for crisp legibility on mobile) via `next/font/google`.

### Dual-Collection CSS Variable Theme System (`data-theme`)
Root defaults (`brand` / unified home) and collection overrides (`[data-theme="beauty"]`, `[data-theme="3d"]`):
- **Unified Brand (`default`):**
  - `--bg-primary`: `#FFF1F5` (Soft Blush Pink)
  - `--bg-secondary`: `#FFF9F5` (Warm Off-White)
  - `--surface`: `#FFFFFF`
  - `--brand-primary`: `#E89AB5` (Rose Pink)
  - `--brand-accent`: `#923D62` (Deep Burgundy)
  - `--brand-lavender`: `#E8DDF8` (Pastel Lavender)
  - `--text-primary`: `#252525` (Charcoal)
  - `--text-muted`: `#5E5459`
- **Beauty & Lifestyle (`data-theme="beauty"`):**
  - `--bg-primary`: `#FFF1F5`, `--bg-secondary`: `#F8F2FC`, `--brand-accent`: `#923D62`, `--badge-bg`: `#E8DDF8`
  - Playful pastel backdrops, expressive benefit pills, soft rose borders.
- **3D Creations (`data-theme="3d"`):**
  - `--bg-primary`: `#FFF9F5`, `--bg-secondary`: `#F5EFEA` (Warm Ivory / Stone), `--brand-accent`: `#252525` / `#8A6A4B` (Warm Bronze), `--badge-bg`: `#ECE4DC`
  - Architectural negative space, craftsmanship & texture focus, subtle warm-stone cards so lamps, gaming stands, and matte black prints look sharp rather than overly pink.

---

## 4. Information Architecture & Routes (Static Export)

Every route ends cleanly with `trailingSlash: true` -> generates `out/<route>/index.html` for direct Hostinger Apache/LiteSpeed URL resolution and page refreshes, plus a custom `404.html`:

| Route | Purpose | Theme Context |
|---|---|---|
| `/` | Unified Homepage: Announcement Bar, Editorial Hero, Shop by Collection, Featured Products, Brand Intro, Why Lovy Bee, Marketplace Spotlight, Instagram Showcase | Unified (`brand`) |
| `/shop/` | Complete Catalogue: Client-side search, collection & subcategory filters, sort (featured / newest / name A–Z / Z–A), collapsible mobile filter drawer, active filter chips, empty state | Dynamic / Unified |
| `/3d-creations/` | Dedicated 3D Creations Storefront: Editorial banner, subcategory pills, craftsmanship highlights, filtered 3D Creations grid | `data-theme="3d"` |
| `/beauty-lifestyle/` | Dedicated Beauty & Lifestyle Storefront: Editorial banner, subcategory pills, skincare/carry highlights, filtered Beauty grid | `data-theme="beauty"` |
| `/products/[slug]/` | Individual Product Page (`generateStaticParams` for all active products): Breadcrumbs, swipeable & zoomable lightbox gallery, variant/colour selector (syncing gallery/marketplace URL when variant defines overrides), description, key features, specs (only verified specs), honest Amazon/Flipkart CTA block + disclaimer, related products | Matches product's collection (`3d` or `beauty`) |
| `/about/` | Editorial Brand Story, Creative Philosophy, Dual-Collection Craft, Instagram CTA | Unified |
| `/contact/` | Contact Channels (`@lovybee.co.in`, optional email/phone/WhatsApp from config), Marketplace Enquiry Notice, Honest Enquiry Form (supports optional Web3Forms/Formspree endpoint via env var; if unconfigured, clearly disables live submit and provides direct email/Instagram routing instead of faking submission) | Unified |
| `/privacy-policy/` & `/terms/` | Clean legal pages referenced in Footer (with marketplace purchase disclaimer) | Unified |
| `/404` (`not-found.tsx`) | Branded custom 404 page (`out/404.html` + `out/404/index.html`) | Unified |
| `/sitemap.xml` & `/robots.txt` | Build-time static metadata routes (`export const dynamic = "force-static"`) | — |

---

## 5. Product Catalogue & Media Asset Mapping (16 Products from Supplied Assets)

All 33 sorted media files in `media files/` and `logo.jpg` will be converted via Python Pillow into optimized `.webp` files inside `public/images/` (preserving clean framing—specifically cropping the black iPhone screenshot bars from `skull-controller-stand.jpeg`).

### 3D Creations (9 Products)
1. **Botanical Leaf Translucent Table Lamp** (`lamps-lighting`, 3 images)
2. **Mountain Peak Ambient Lamp** (`lamps-lighting`, 2 images)
3. **Spiral Swirl 3D-Printed Lamp** (`lamps-lighting`, 2 images; variants: Translucent, Blue, White)
4. **PS5 Dual Controller Stand** (`gaming-accessories`, 5 images)
5. **PlayStation Symbols Controller Stand** (`gaming-accessories`, 2 images)
6. **Matte Skull Controller Stand** (`gaming-accessories`, 1 cropped image)
7. **Motorsport M-Series Wall Clock** (`home-decor`, 2 images)
8. **Creator Mini Mic Flag Cube** (`functional-accessories`, 2 images)
9. **Hookah Hose Clip Holder** (`functional-accessories`, 1 image)

### Beauty & Lifestyle (7 Products)
10. **Star & Heart Hydrocolloid Acne Patches (36 Patches)** (`acne-patches`, 5 images; verified details from packaging: 36 patches, 10mm Star & 12mm Heart, hydrocolloid spot cover)
11. **Invisible Circle Hydrocolloid Acne Patches (36 Patches)** (`acne-patches`, 3 images; verified details from packaging: 36 patches, 10mm & 12mm circles, invisible protection)
12. **Butterfly Lip Balm & Eyeliner Holder Keychain** (`lip-balm-eyeliner-holders`, 1 image; verified from creative: PETG plastic, twist-to-open lock, Purple / Grass Green / Baby Pink)
13. **Heart Lip Balm & Eyeliner Holder Keychain** (`lip-balm-eyeliner-holders`, 1 image; verified from creative: PETG plastic, twist lock, LovyBee heart charm, Purple / Red / Baby Pink)
14. **Butterfly Embossed Mini Storage Keychain** (`keychains`, 1 image; Lavender)
15. **Heart Embossed Mini Storage Keychain** (`keychains`, 1 image; Crimson Red)
16. **Blossom Floral Embossed Mini Storage Keychain** (`keychains`, 1 image; Hot Pink)

*(Specs strictly stick to details directly visible on the supplied creatives/packaging; unverified dimensions/prices are omitted.)*

---

## 6. Centralized Configuration Architecture

```
src/
├── config/
│   ├── site.ts          # Brand name, tagline, logo, announcement bar, social/contact info, marketplace store URLs, legal/disclaimer copy
│   ├── navigation.ts    # Top nav items, mega-menu subcategories (derived/validated against active categories), footer links
│   └── categories.ts    # Primary collections, theme keys, descriptions, subcategory metadata
├── data/
│   └── products.ts      # Typed Product[] catalogue (id, slug, name, category, subcategory, descriptions, images, variants, features, specs, amazonUrl, flipkartUrl, featured, visible, dates)
├── lib/
│   ├── catalog.ts       # Pure query helpers: getVisibleProducts, filterProducts, sortProducts, getProductBySlug, getRelatedProducts, getActiveCategories
│   └── seo.ts           # Metadata + Organization & Product JSON-LD builders (strictly no fabricated prices/ratings)
├── app/                 # App Router pages, layout, globals.css, sitemap.ts, robots.ts, not-found.tsx
└── components/          # Reusable Navbar, MegaMenu, MobileDrawer, AnnouncementBar, Hero, CollectionCards, ProductCard, ProductGrid, ProductGallery, MarketplaceButtons, CatalogExplorer, ContactForm, Footer, MotionPrimitives
```

---

## 7. Hosting, Static Export & CI/CD

- **`next.config.ts`:** `output: "export"`, `trailingSlash: true`, `images: { unoptimized: true }`.
- **Hostinger `public_html` Compatibility:** Include `public/.htaccess` (copied into `out/.htaccess`) to serve clean directory routes, `404.html` for missing paths, HTTPS/compression/cache headers without breaking Vercel (Vercel ignores `.htaccess`).
- **GitHub Actions Workflows (`.github/workflows/`):**
  1. `ci.yml`: Runs on push & PR to `main` — `npm ci`, `npm run typecheck`, `npm run lint`, `npm run build` (verifies `out/` generation + smoke checks key HTML/sitemap/404 outputs).
  2. `deploy-hostinger.yml`: Runs on push to `main` (and manual `workflow_dispatch`) — validates & builds `out/`, then deploys `out/` to Hostinger `public_html` via `SamKirkland/FTP-Deploy-Action` using GitHub Secrets (`HOSTINGER_FTP_SERVER`, `HOSTINGER_FTP_USERNAME`, `HOSTINGER_FTP_PASSWORD`, optional `HOSTINGER_FTP_PORT` / `HOSTINGER_REMOTE_DIR`). No credentials stored in git.

---

## 8. Builder Self-Check & Verification Plan

Reviewing as a builder:
- *Are all dynamic routes covered by `generateStaticParams`?* Yes: `/products/[slug]/` reads `getVisibleProducts()` (and visible slugs), and collection pages `/3d-creations/` and `/beauty-lifestyle/` are explicit static routes.
- *Are URL query filters (e.g. `/shop/?category=3d-creations&subcategory=lamps-lighting&q=lamp`) compatible with static export?* Yes: `CatalogExplorer` reads/writes `window.location.search` / `useSearchParams` wrapped in `<Suspense>` on client hydration so pre-rendered `/shop/index.html` works cleanly with static hosting.
- *Is ContactForm honest without backend?* Yes: optional `NEXT_PUBLIC_CONTACT_FORM_ENDPOINT` (Web3Forms/Formspree) enables live static form submission; when unset, UI clearly indicates direct Instagram/email contact and prevents fake success states.
- *Verification:* `npm run typecheck`, `npm run lint`, `npm run build`, automated Playwright/headless browser check across desktop (`1440px`) and mobile (`390px`) against the built `out/` static output, checking zero console errors, zero horizontal overflow, working filters/galleries, and real rendered images.
