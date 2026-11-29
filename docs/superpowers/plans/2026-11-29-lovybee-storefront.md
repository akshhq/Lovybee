# Lovy Bee Static Storefront Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and verify the complete Lovy Bee static commercial product catalogue storefront (`output: "export"`) compatible with both Hostinger shared hosting (`public_html/`) and Vercel, plus GitHub Actions CI/CD and full documentation.

**Architecture:** Next.js App Router (TypeScript) configured with `output: "export"`, `trailingSlash: true`, and `images: { unoptimized: true }`, styled via Tailwind CSS v4 + CSS custom properties for unified (`brand`), `beauty`, and `3d` themes, animated with Motion (`motion/react` with `MotionConfig reducedMotion="user"`), and backed by centralized `src/config/*` + `src/data/products.ts`. All 33 product photos and `logo.jpg` are pre-optimized to `.webp` inside `public/images/`.

**Tech Stack:** Next.js, TypeScript, Tailwind CSS, `motion`, `lucide-react`, Python Pillow (asset conversion), Node/Playwright or Vitest/TypeScript verification.

**Spec:** [2026-11-29-lovybee-storefront-design.md](../../specs/2026-11-29-lovybee-storefront-design.md)

## Global Constraints
- `output: "export"`, `trailingSlash: true`, `images: { unoptimized: true }` in `next.config.ts`.
- Zero server actions, middleware, runtime API routes, databases, cart, checkout, login, or admin dashboard.
- Zero fabricated product specs, prices, ratings, fake reviews, stock images, or fake Amazon/Flipkart placeholder links.
- Every dynamic route uses `generateStaticParams()`; `sitemap.ts` and `robots.ts` use `export const dynamic = "force-static"`.
- Respect `prefers-reduced-motion`, WCAG AA contrast, zero horizontal overflow on mobile/desktop.

## Review Focus
- Direct refresh on nested static routes (`/shop/`, `/products/<slug>/`, `/3d-creations/`, `/beauty-lifestyle/`) with `trailingSlash: true` and `.htaccess` for Hostinger `public_html`.
- `/shop/` client-side query param hydration (`?category=`, `?subcategory=`, `?q=`) wrapped in `<Suspense>` so static export succeeds without Next.js CSR bailout errors.
- Missing `amazonUrl` / `flipkartUrl` on products gracefully hides missing marketplace buttons and displays an honest availability note instead of broken or homepage links.
- Contact form without `NEXT_PUBLIC_CONTACT_FORM_ENDPOINT` refuses fake submission and provides honest Instagram/email alternatives; with an endpoint configured, validates all fields before POSTing.
- `skull-controller-stand.webp` cleanly cropped so phone screenshot UI bars are removed without clipping the product.

---

### Task 1: Next.js Scaffolding, Static Export Config & Hostinger `.htaccess`
**Files:** `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `public/.htaccess`, `.gitignore`
**Steps:**
- [ ] Initialize Next.js (TypeScript, Tailwind CSS, ESLint, App Router) in `D:\Clg\Client Work\LovyBee` without overwriting `prompt.md`, `logo.jpg`, `media files/`, or `docs/`.
- [ ] Install `motion` and `lucide-react`.
- [ ] Configure `next.config.ts` with `output: "export"`, `trailingSlash: true`, `images: { unoptimized: true }`.
- [ ] Add `typecheck` script (`tsc --noEmit`) to `package.json`.
- [ ] Create `public/.htaccess` with Hostinger Apache/LiteSpeed rules (`ErrorDocument 404 /404.html`, compression, cache headers for `/_next/static` and `/images`).

### Task 2: WebP Media Optimization Pipeline
**Files:** `scripts/optimize-images.py` (or scratch/build helper), `public/images/**/*`
**Steps:**
- [ ] Convert `logo.jpg` -> `public/images/brand/lovybee-logo.webp` (plus crisp favicon/apple-icon PNG/ICO derivatives in `src/app/` or `public/`).
- [ ] Convert all 33 sorted images from `media files/` -> `public/images/products/.../*.webp` (max 1400px longest side, quality 84, EXIF auto-orient), cleanly cropping the iPhone screenshot bars on `skull-controller-stand.jpeg`.
- [ ] Verify all 34 `.webp` outputs exist and are lightweight.

### Task 3: Centralized Config, Product Data & Catalog/SEO Utilities
**Files:** `src/config/site.ts`, `src/config/categories.ts`, `src/config/navigation.ts`, `src/data/products.ts`, `src/lib/catalog.ts`, `src/lib/seo.ts`, `src/lib/catalog.test.ts`
**Steps:**
- [ ] Define `SiteConfig`, `CategoryConfig`, `Product`, `ProductVariant` TypeScript types.
- [ ] Populate `site.ts` (brand, announcement text, Instagram URL `@lovybee.co.in`, optional email/phone/WhatsApp, optional `NEXT_PUBLIC_CONTACT_FORM_ENDPOINT`, disclaimers), `categories.ts` (3D Creations & Beauty & Lifestyle with only active subcategories), `navigation.ts`, and all 16 real products in `products.ts`.
- [ ] Implement `catalog.ts` (`getVisibleProducts`, `getFeaturedProducts`, `getProductBySlug`, `filterProducts`, `sortProducts`, `getRelatedProducts`, `getActiveSubcategories`, `getCatalogStats`).
- [ ] Implement `seo.ts` (canonical metadata builder, `Organization` and `Product` JSON-LD with strictly factual fields).
- [ ] Write and run unit tests (`node --test` or `tsx`) verifying filter/sort/slug/visibility/missing-URL behavior.

### Task 4: Dual-Theme Styling, Typography & Core UI Components
**Files:** `src/app/globals.css`, `src/app/layout.tsx`, `src/components/MotionPrimitives.tsx`, `src/components/AnnouncementBar.tsx`, `src/components/Navbar.tsx`, `src/components/Footer.tsx`, `src/components/ProductCard.tsx`, `src/components/ProductGrid.tsx`, `src/components/MarketplaceButtons.tsx`, `src/components/Breadcrumbs.tsx`
**Steps:**
- [ ] Set up `Fraunces` + `Plus Jakarta Sans` via `next/font/google`, root CSS variables (`brand`, `[data-theme="beauty"]`, `[data-theme="3d"]`), smooth focus rings, and reduced-motion safeguards.
- [ ] Build `MotionConfig` wrapper + subtle entrance/reveal primitives (`FadeIn`, `StaggerGrid`).
- [ ] Build `AnnouncementBar` (dismissible, config-driven), sticky `Navbar` with desktop mega-menu dropdowns, quick search trigger, Instagram link, mobile drawer (no cart/account icons).
- [ ] Build `ProductCard` (dual-image hover swap, collection-aware framing, optional badge, marketplace availability pills, "View Product" CTA) and `MarketplaceButtons` (conditional Amazon/Flipkart buttons + disclaimer + honest "Coming Soon" state when both URLs are absent).
- [ ] Build `Footer` with brand summary, quick links, collections, social/marketplace links, contact summary, legal links, and marketplace disclaimer.

### Task 5: Storefront Pages, Interactive Catalogue & Static SEO Routes
**Files:** `src/app/page.tsx`, `src/app/shop/page.tsx`, `src/app/3d-creations/page.tsx`, `src/app/beauty-lifestyle/page.tsx`, `src/app/products/[slug]/page.tsx`, `src/app/about/page.tsx`, `src/app/contact/page.tsx`, `src/app/privacy-policy/page.tsx`, `src/app/terms/page.tsx`, `src/app/not-found.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/components/CatalogExplorer.tsx`, `src/components/ProductDetailView.tsx`, `src/components/ProductGallery.tsx`, `src/components/ContactForm.tsx`
**Steps:**
- [ ] Homepage (`/`): Hero editorial composition using real product photography, Shop by Collection cards, Featured Products, Brand Introduction, Why Lovy Bee, Marketplace Spotlight, Instagram Showcase (`A Little More Lovy Bee` curated static gallery).
- [ ] `/shop/` (`CatalogExplorer` inside `<Suspense>`): Real-time search, collection + subcategory filters, sort dropdown, active filter tags, clear filters, count indicator, empty state, collapsible mobile filter drawer.
- [ ] `/3d-creations/` and `/beauty-lifestyle/`: Dedicated collection storefronts wrapped in `data-theme="3d"` and `data-theme="beauty"` with tailored editorial heroes, material/craft or benefit highlights, and pre-filtered subcategory browsing.
- [ ] `/products/[slug]/`: `generateStaticParams()` + `generateMetadata()`, Breadcrumbs, swipeable & zoom/lightbox `ProductGallery`, variant switcher, verified specs/features, `MarketplaceButtons`, related products, JSON-LD.
- [ ] `/about/`, `/contact/` (honest validation & optional static endpoint), `/privacy-policy/`, `/terms/`, `not-found.tsx`, `sitemap.ts`, `robots.ts`.

### Task 6: GitHub Actions Workflows & Comprehensive `README.md`
**Files:** `.github/workflows/ci.yml`, `.github/workflows/deploy-hostinger.yml`, `.env.example`, `README.md`
**Steps:**
- [ ] Write `.github/workflows/ci.yml` (checkout, Node 22, `npm ci`, `npm run typecheck`, `npm run lint`, `npm run build`, verify `out/index.html`, `out/404.html`, `out/sitemap.xml`).
- [ ] Write `.github/workflows/deploy-hostinger.yml` (validation + build + FTP/FTPS deploy of `./out/` via `SamKirkland/FTP-Deploy-Action@v4.3.5` using GitHub Secrets).
- [ ] Write `.env.example` documenting optional `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_CONTACT_FORM_ENDPOINT`.
- [ ] Write comprehensive `README.md` covering every topic requested by the user.

### Task 7: Verification & Browser Inspection
**Steps:**
- [ ] Run `npm run typecheck`, `npm run lint`, unit tests, and `npm run build`.
- [ ] Inspect `out/` directory structure (`index.html`, `shop/index.html`, `3d-creations/index.html`, `beauty-lifestyle/index.html`, `products/*/index.html`, `404.html`, `sitemap.xml`, `robots.txt`, `.htaccess`).
- [ ] Serve `out/` statically and verify rendered pages in a real headless browser at desktop (`1440px`) and mobile (`390px`), checking zero console/network errors, zero broken images, zero horizontal overflow, working search/filters/product gallery/mobile menu.
