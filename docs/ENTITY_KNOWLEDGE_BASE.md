> Historical reference. For the current Node storefront use [Search discovery](SEO.md) and [Owner activation](SEO-LAUNCH.md).

# Lovy Bee — Entity & Terminology Knowledge Base

Authoritative reference for keeping brand, collection, product, and ordering facts consistent across HTML, metadata, structured data, and LLM discovery files.

## 1. Canonical Brand Entity

| Attribute | Confirmed Value | Source |
|---|---|---|
| Primary Brand Name | `Lovy Bee` | `src/config/site.ts` |
| Wordmark | `LovyBêe™` | `src/config/site.ts` |
| Alternate Names | `LovyBee`, `LovyBêe` | `src/config/site.ts` |
| Tagline | `Love Your Skin. Be Your Best.` | `src/config/site.ts` |
| Primary Market / Locale | India (`en-IN`, `en_IN`, `INR`) | `src/config/site.ts` |
| Official Instagram | `@lovybee.co.in` (`https://www.instagram.com/lovybee.co.in/`) | `src/config/site.ts` |
| Configured Canonical Origin | `https://lovybee.com` (`NEXT_PUBLIC_SITE_URL` override) | `src/config/site.ts`, `.github/workflows/ci.yml` |
| Legal / Store Address | Not publicly configured in repo | Do **not** invent |
| Email / Phone / WhatsApp | Not publicly configured in repo | Do **not** invent |

> **Flagged Ambiguity (Owner Confirmation Required):** Repository config, CI, and security docs reference `lovybee.com` (`store.lovybee.com`), while the official Instagram handle is `@lovybee.co.in` (and an optional comment cites `hello@lovybee.co.in`). Confirm the single production domain before launching Search Console submissions and update `NEXT_PUBLIC_SITE_URL` if needed.

## 2. Primary Collections (Taxonomy)

| Collection Name | Slug / Route | Theme Token | Confirmed Product Subcategories (Populated) | Empty Configured Subcategories |
|---|---|---|---|---|
| **Skin care & Beauty** | `/skin-care-beauty/` (listing: `/skin-care-beauty/collection/`) | `beauty` | `acne-patches` (Acne & Pimple Patches), `korean-nails` (Korean Nails) | `lip-balm-eyeliner-holders` (0 items currently in `products.ts`) |
| **Lifestyle** | `/lifestyle/` (listing: `/lifestyle/collection/`) | `3d` | `lamps-lighting` (Lamps & Lighting), `gaming-accessories` (Gaming Accessories), `home-decor` (Home Décor) | `functional-accessories`, `keychains` (0 items currently in `products.ts`) |

## 3. Current Static Catalogue Inventory (19 Visible Products)

- **Skin care & Beauty (7):**
  - `acne-patches-heart-star` (`LBPPPH`, listed ₹149, featured)
  - `acne-patches-heart-design` (`LBPP10`, listed ₹149)
  - `korean-nails-abstract-pastel-lbkn03` (`LBKN03`, listed ₹149)
  - `korean-nails-butterfly` (`LBKN04`, listed ₹149, featured)
  - `korean-nails-chocolate` (`LBKN05`, listed ₹149)
  - `korean-nails-abstract-blue-lbkn06` (`LBKN06`, listed ₹149)
  - `korean-nails-kitty` (`LBKN01`, listed ₹149)
- **Lifestyle (12):**
  - `f1-logo-desk-stand` (`LBF1LOGO`, listed ₹349)
  - `hanuman-ji-3d-idol-25-g` (`LBSEATHNMN`, listed ₹199)
  - `hanuman-ji-3d-idol-50-g` (`LB3DHNMN`, listed ₹299)
  - `neem-karori-baba-idol` (`LBNKB`, listed ₹299)
  - `khatu-shyam-ji-idol` (`LBKTH`, listed ₹199)
  - `m3-motorsport-wall-clock` (`CRSHM3`, listed ₹999, featured)
  - `ps5-dual-controller-stand` (`LBGCPS5`, listed ₹849, featured)
  - `playstation-controller-holder-stand` (`LBGC01`, listed ₹479)
  - `skull-playstation-controller-stand` (`LBGCSKL`, listed ₹749)
  - `spiral-vase-3d-lamp-blue` (no SKU, listed ₹499)
  - `spiral-vase-3d-lamp-white` (no SKU, price on enquiry)
  - `spiral-vase-3d-lamp-transparent` (no SKU, price on enquiry)

## 4. Ordering & Trust Facts (Avoiding AI Misrepresentation)

- **Static catalogue model:** Listed prices (in INR) reflect catalogue records where available; 2 lamps show `"Price on enquiry"`.
- **Live stock & checkout:** Not confirmed in the static build. Only active WooCommerce checkout or external marketplace pages (Amazon / Flipkart) confirm live stock, pricing, delivery, and returns.
- **Custom 3D printing:** Enquiries are accepted via `/contact/?type=custom` with dimensions, quantity, deadline, and optional reference images.
- **Ratings / reviews:** None exist in the static catalogue (`0/19`). Never cite star ratings or review counts unless provided by a verified live feed.
- **Medical / skincare claims:** Do not make unverified dermatological or clinical efficacy claims for acne patches or nail products.
- **Legal pages:** `/privacy-policy/` and `/terms/` are currently marked `"Draft for review"`. Do not treat them as finalised legal policies until approved.

## 5. Terminology Risks & Disambiguation

| Term / Pattern | Risk | Standard Usage |
|---|---|---|
| `Lovy Bee` vs `LovyBee` vs `LovyBêe™` | Split entity signals | Use `Lovy Bee` as primary name everywhere; list `LovyBee` and `LovyBêe` in `Organization.alternateName`. |
| `Listed price` vs `In stock` | AI may assume static prices guarantee stock | Always describe INR figures as listed/catalogue prices; omit `availability: InStock` in static JSON-LD. |
| `Lifestyle` vs `3D Creations` | Legacy URL/label reference | Current canonical route and label is **Lifestyle** (`/lifestyle/`); legacy `3d-creations` redirects are handled in filter resolution only. |
| `Skin care & Beauty` vs `Beauty & Lifestyle` | Legacy label reference | Current canonical route and label is **Skin care & Beauty** (`/skin-care-beauty/`). |
| Gallery images sharing source `alt` | Poor image indexing and accessibility | Disambiguated at render time via `buildContextualImageAlt()`. |
| Missing SKUs on 3 Spiral Vase lamps | Missing `sku`/`mpn` in Product JSON-LD | Assign official SKUs in `src/data/products.ts` when finalized. |
