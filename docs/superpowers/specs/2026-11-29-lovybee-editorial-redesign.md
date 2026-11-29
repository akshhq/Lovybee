# Lovy Bee — "The Lovy Bee Edit" UI/UX Redesign Specification

**Branch:** `redesign/editorial-storefront`
**Date:** 2026-11-29
**Brand Reference:** `https://www.instagram.com/lovybee.co.in/`

---

## 1. Repository & Render Audit (Phase 1 Findings)

Inspecting all current components and pages (`page.tsx`, `globals.css`, `layout.tsx`, `HeroCarousel.tsx`, `CollectionStorefront.tsx`, `ProductCard.tsx`, `FeaturedShowcase.tsx`, `Navbar.tsx`, `Footer.tsx`, `CatalogExplorer.tsx`, `ProductDetailView.tsx`, `ProductGallery.tsx`, `MarketplaceButtons.tsx`, `MotionPrimitives.tsx`, `categories.ts`, `ranges.ts`, `products.ts`) surfaced the following issues:

1. **AI-Template Composition & Component Repetition:**
   - Autoplay `HeroCarousel` (`setInterval` 6s) with pastel linear gradients, pill indicator dots, and the cliché `col-span-7` + `col-span-5` stacked 3-tile collage.
   - Repeated rounded-card containers (`rounded-2xl`/`rounded-3xl`) wrapping nearly every section (Hero cards, 4-column USP strip, `Shop by Collection` split cards, `FeaturedShowcase` spring pill tabs, dark `Discover Here` 2-box band, `About` logo-in-card & 3-column philosophy cards, `ProductDetailView` boxed marketplace/spec/usage containers, `CatalogExplorer` pill-chip toolbar).
   - Identical collection landing layouts via one shared `CollectionStorefront.tsx` differing only in CSS variables.
   - Duplicate product imagery across adjacent homepage bands (`botanical-leaf-lamp-02.webp` and `acne-patches-star-heart-lifestyle.webp` repeated 3–4 times on `/`).
   - Generic uppercase eyebrow kickers (`OUR STORY`, `CREATIVE PHILOSOPHY`, `COMPLETE CATALOGUE`), `<Sparkles>` icons, unverified `badge: "Bestseller"`, and `"View Product"` full-width coloured buttons repeated on every card.
2. **Typography & Copy Drift:**
   - `Fraunces` + `Plus Jakarta Sans` defaulted to generic AI editorial serif/sans pairing.
   - Copy relied on abstract clichés (*"Creativity Meets Everyday Living"*, *"Thoughtful Little Objects for Everyday Joy"*, *"Turn spot care into a cute, gentle ritual"*) rather than concrete product descriptions.
3. **Competitor Takeaways (Without Copying Templates):**
   - *Dot & Key / Foxtale / Plum / Aqualogica:* Bold solid colour blocking per product world, tactile colour-swatch discovery, immediate category entry, clear product hierarchy.
   - *Minimalist / Dr. Sheth's / The Derma Co.:* Clean unboxed specification tables, direct usage notes, quiet discipline on PDP details.
   - *Chumbak / Nestasia / Objectry:* Magazine-like image crops, expressive warmth balanced with gallery-level architectural restraint for sculptural objects, letting product texture and silhouette carry visual interest instead of decorative borders.

---

## 2. Creative Direction: **The Lovy Bee Edit**

A product-first digital editorial storefront inspired by independent lifestyle print catalogues. Surfaces stay flat, borders are crisp hairlines, colour appears in intentional solid fields, and photographs and typography sit directly on the page canvas.

### Typography System (2 Families Only)
- **Display (`--font-display`):** **`Bricolage Grotesque`** (`600`, `700`) — expressive, subtly quirky modern grotesque with strong personality for editorial headlines, collection marks, and product titles (`text-wrap: balance`, tight negative tracking on large display scales).
- **UI & Body (`--font-sans`):** **`DM Sans`** (`400`, `500`, `600`) — clean, legible neutral geometric sans for product details, navigation, filters, specs, and compact metadata.

### Brand Motif
- Derived directly from `logo.jpg`: a minimal geometric **double-wing / heart-arc SVG mark** (`BeeWingMark`) used sparingly as a subtle divider or signature anchor (never scattered as confetti/sparkles).

### Palette & Dual-Personality Tokens (`globals.css`)
- **Global Brand (`:root`):**
  - Paper: `#F8F5ED` (`--lb-paper`)
  - Warm Cream / Secondary: `#F2ECE0` (`--lb-cream`)
  - Ink: `#2B2426` (`--lb-ink`)
  - Muted Ink: `#61565A` (`--lb-ink-muted`)
  - Blush: `#F3BCD0` (`--lb-blush`)
  - Honey: `#F0E1A3` (`--lb-honey`)
  - Berry Accent: `#C52E69` (`--lb-berry`)
  - White: `#FFFFFF`
- **Beauty & Lifestyle (`[data-theme="beauty"]`):**
  - Grounds: `#FFF5F7` (rose paper), `#F5B8D0` (campaign blush), `#DAD0F2` (lilac block)
  - Accents: `#C52E69` (vivid berry), `#2B2426` (ink)
- **3D Creations (`[data-theme="3d"]`):**
  - Grounds: `#F4F0E7` (stone plaster), `#D7CAB7` (warm sand block), `#A6A995` (muted sage-olive accent)
  - Ink & Primary Accent: `#292923`

---

## 3. Page & Component Architecture

### Global Chrome
- **Navigation (`Navbar.tsx`):** Clean single-row header on `#F8F5ED` with hairline bottom rule (`1px solid`), Lovy Bee mark + wordmark, compact navigation (`Shop All`, `Beauty & Lifestyle`, `3D Creations`, `About`, `Contact`), interactive collection submenu, inline search trigger, Instagram link, and responsive mobile drawer. No cart/account icons, no announcement ticker bloat.
- **Footer (`Footer.tsx`):** Solid `#2B2426` ink band with 3 focused columns: Brand identity & Instagram, Navigation (Collections + Info), and Marketplace & Legal note (`Amazon` / `Flipkart` model + disclaimer).

### Homepage (`src/app/page.tsx`)
1. **Static Split Campaign Hero:** *"Objects of everyday affection."* — Full-bleed asymmetric two-world composition directly linking **For you — Beauty & Lifestyle** (`acne-patches-invisible-in-hand.webp` / blush block) and **For your space — 3D Creations** (`botanical-leaf-lamp-02.webp` / warm stone block) as integrated photographic halves of the hero rather than separate category boxes.
2. **The Latest Edit (Featured Products):** Curated 6-item asymmetric/editorial grid showcasing large photography, product title, category, actual swatches, and quiet hover navigation—no full-width CTA buttons or repeated descriptions.
3. **Two Dedicated Editorial Features:**
   - *Beauty & Lifestyle Feature:* Bold `#F5B8D0` solid colour block pairing Star & Heart Acne Patches and Butterfly Lip Balm Keychains with concise, factual product copy.
   - *3D Creations Feature:* Architectural `#F4F0E7` / `#D7CAB7` split spotlighting Mountain Peak Lamp & PlayStation Symbols Stand with crisp material-texture close-ups.
4. **Short Brand Note + Curated Instagram Strip + Concise Marketplace Notice:** Plain, grounded copy explaining Lovy Bee's dual craft and external Amazon/Flipkart purchase model alongside a clean 5-frame photographic strip from supplied creatives.

### Independent Collection Experiences (Distinct Layouts!)
- **Beauty & Lifestyle (`src/components/BeautyCollectionView.tsx` on `/beauty-lifestyle/`):**
  - Expressive asymmetric campaign header (`#F5B8D0` + `#FFF5F7` colour blocks, large rotated/offset macro product framing, `Bricolage Grotesque` headline).
  - Editorial campaign band featuring **Acne Patches** (*36 patches, 10mm & 12mm*) and **Carry Keychains** (*PETG twist-lock holders & mini storage jars*) without unverified medical claims.
  - Interactive subcategory index (`Acne & Pimple Patches`, `Lip Balm & Eyeliner Holders`, `Keychains`) + expressive pastel-framed product cards (`variant="beauty"`).
- **3D Creations (`src/components/ThreeDCollectionView.tsx` on `/3d-creations/`):**
  - Architectural gallery-style storefront (`#F4F0E7` paper, `#D7CAB7` blocks, `#292923` charcoal rules, sharp 2px–4px radii, `tabular-nums` index tags).
  - Curated category spotlight bands (**Lighting**, **Gaming Setups**, **Wall & Functional**) celebrating sculpted silhouettes and textures.
  - Clean architectural catalogue grid (`variant="3d"`) with raw `4:5` / `1:1` photography, minimal hairline borders, and quiet hover details.

### Product Cards, Catalogue & Product Detail Pages
- **`ProductCard.tsx`:** Flat editorial presentation (`aspect-[4/5]` or `aspect-square`, subtle secondary image hover crossfade, clickable photo + title, concise subcategory label, real swatch dots when `variants` exist, zero heavy card shadows/borders/badges/full-width buttons). Supports `tone="beauty" | "3d" | "editorial"`.
- **`CatalogExplorer.tsx` (`/shop/`):** Consumer-first underlined collection tabs (`All`, `Beauty & Lifestyle`, `3D Creations`), clean subcategory links, quiet search bar + sort selector, collapsible mobile filter drawer, clear product count.
- **`ProductDetailView.tsx` & `ProductGallery.tsx` (`/products/[slug]/`):** Edge-to-edge sticky gallery with clean thumbs, swipe & lightbox; unboxed typographic product hierarchy separated by crisp `1px` rules (`Brand / Subcategory`, `Title`, short intro, swatch picker, `MarketplaceButtons` with Amazon/Flipkart or Instagram fallback, specs table, key features, usage note); clean related products row.

### Copywriting & Data Cleanup (`products.ts`, `categories.ts`, `site.ts`)
- Remove unverified `"Bestseller"` badge and rewrite abstract copy into concise, concrete, product-specific copy across all 16 products (no fabricated prices, specs, ratings, or medical claims).
- Remove obsolete `HeroCarousel.tsx`, `CollectionStorefront.tsx`, `FeaturedShowcase.tsx`, and `ranges.ts` once replaced so zero legacy code remains.

### Verification Plan (Phase 8)
- `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` (root + `/Lovybee` `NEXT_PUBLIC_BASE_PATH` check).
- Static HTML/asset/link/JSON-LD integrity audit across `out/`.
- Headless Edge/Chrome visual screenshots at `360px`, `390px`, `768px`, `1024px`, `1440px`, and `1920px` inspected via `read_file` to verify zero overflow, clean typography, distinct collection identities, and crisp mobile/desktop layouts.
