# Lovy Bee — Official Product Catalogue Website

[![CI](https://github.com/akshhq/Lovybee/actions/workflows/ci.yml/badge.svg)](https://github.com/akshhq/Lovybee/actions/workflows/ci.yml)
[![Deploy to GitHub Pages](https://github.com/akshhq/Lovybee/actions/workflows/deploy-github-pages.yml/badge.svg)](https://github.com/akshhq/Lovybee/actions/workflows/deploy-github-pages.yml)

Official static commercial product catalogue for **Lovy Bee** (`@lovybee.co.in`), showcasing **3D Creations** (sculptural lamps, gaming stands, home décor, creator accessories) and **Beauty & Lifestyle** essentials (hydrocolloid acne patches, lip balm/eyeliner holder keychains, mini storage keychains) with direct marketplace redirection to **Amazon** and **Flipkart**.

Built with Next.js App Router (`output: "export"`), TypeScript, Tailwind CSS and Motion, with self-hosted fonts—designed to run identically on **Hostinger shared hosting (`public_html/`)** and **Vercel** without any backend, database, or Node.js server in production.

---

## Key Features

- **Two-shelf design system ("Layers"):** printed layer-line motifs, chamfered photos, a lamp-amber **3D Creations** shelf and a blush-pink **Beauty & Lifestyle** shelf. See `docs/DESIGN.md`.
- **100% Static Export (`out/`):** Pre-renders all 28 routes (homepage, catalogue, collections, 16 product pages via `generateStaticParams()`, About, Contact, legal pages, `404.html`, `sitemap.xml`, and `robots.txt`).
- **Client-Side Catalogue Discovery:** Live search, collection & subcategory filtering, sorting (featured, newest, A–Z, Z–A), collapsible mobile filter drawer, and empty-state recovery.
- **Interactive Product Pages:** Swipeable mobile gallery, fullscreen zoom lightbox, colour/variant selector, verified specifications, and dynamic Amazon/Flipkart redirect buttons.
- **Centralized Content & Product Data:** Add or edit products, images, categories, contact info, and marketplace links in TypeScript config files and rebuild.

---

## 1. Local Development

### Prerequisites

- **Node.js 22+** and **npm**
- **Python 3 + Pillow** *(only needed if re-running image conversion to WebP)*

### Setup & Run

```bash
# Clone the repository
git clone https://github.com/akshhq/Lovybee.git
cd Lovybee

# Install dependencies
npm install

# (Optional) Configure local environment variables
cp .env.example .env.local

# Start local development server
npm run dev
```

Visit `http://localhost:3000`.

### Available Commands

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Generate the production static website in `out/` |
| `npm run typecheck` | Run strict TypeScript validation (`tsc --noEmit`) |
| `npm run lint` | Run ESLint across the codebase |
| `npm test` | Run catalogue filtering, visibility & slug unit tests |
| `npm run optimize-images` | Convert `logo.jpg` and `media files/` into `.webp` assets in `public/images/` |

---

## 2. Project Structure

```text
├── .github/
│   └── workflows/
│       ├── ci.yml                 # Build, lint, typecheck, test & out/ verification on PR/push
│       ├── deploy-github-pages.yml # Temporary hosting via GitHub Pages (Source: GitHub Actions)
│       └── deploy-hostinger.yml   # Automated FTPS deployment of out/ to Hostinger
├── docs/
│   └── DESIGN.md                  # The "Layers" design system and content rules
├── media files/                   # Sorted original photography archive
├── public/
│   ├── .htaccess                  # Hostinger Apache/LiteSpeed routing, 404, compression & cache rules
│   ├── apple-touch-icon.png
│   ├── favicon.png
│   └── images/                    # Optimized WebP brand logo & product images
├── scripts/
│   └── optimize-images.py         # Python Pillow WebP optimizer
├── src/
│   ├── app/                       # Next.js App Router pages, layout, globals.css, sitemap, robots, 404
│   ├── components/                # Navbar, Footer, ProductCard, ProductIndex, ProductGallery, CatalogExplorer, ContactForm
│   ├── config/
│   │   ├── site.ts                # Brand copy, announcement bar, Instagram, contact channels & disclaimers
│   │   ├── categories.ts          # 3D Creations & Beauty & Lifestyle themes, highlights & subcategories
│   │   └── navigation.ts          # Header, mega-menu & footer navigation links
│   ├── data/
│   │   └── products.ts            # Centralized product catalogue (16 initial products)
│   ├── lib/
│   │   ├── catalog.ts             # Pure filtering, sorting, related products & visibility helpers
│   │   └── seo.ts                 # Canonical metadata, Open Graph & JSON-LD structured data
│   └── types/
│       └── catalog.ts             # TypeScript interfaces for products, variants & categories
├── .env.example
├── .gitattributes
├── .gitignore
├── next.config.ts                 # Static export configuration (output: "export", trailingSlash: true)
└── package.json
```

---

## 3. Product Addition and Modification

All products are managed in **`src/data/products.ts`**.

### Adding a Product

1. Place optimized `.webp` image(s) in `public/images/products/<collection>/<subcategory>/`.
2. Add a new entry to the `products` array in `src/data/products.ts`:

```ts
{
  id: "lb-3d-010",
  name: "New Product Name",
  slug: "new-product-name",
  category: "3d-creations", // or "beauty-lifestyle"
  subcategory: "lamps-lighting",
  shortDescription: "Concise one-line card summary.",
  detailedDescription: "Full product overview shown on the product detail page.",
  featuredImage: {
    src: "/images/products/3d-creations/lamps-lighting/example-01.webp",
    alt: "Descriptive image alt text",
  },
  images: [
    {
      src: "/images/products/3d-creations/lamps-lighting/example-01.webp",
      alt: "Descriptive image alt text",
      label: "Front View",
    },
  ],
  keyFeatures: [
    "Verified feature 1",
    "Verified feature 2",
  ],
  amazonUrl: "https://www.amazon.in/dp/YOUR_ASIN",
  flipkartUrl: "https://www.flipkart.com/your-listing",
  featured: true,
  visible: true,
  dateAdded: "2026-12-01",
  lastUpdated: "2026-12-01",
}
```

3. Run `npm run typecheck && npm run build`. Next.js automatically pre-renders `/products/<slug>/index.html` and updates `/shop/`, collection pages, and `/sitemap.xml`.

### Hiding or Removing a Product

- Set `visible: false` on any item in `src/data/products.ts` to exclude it from the storefront, search/filters, and sitemap without deleting its data—or delete the object completely and rebuild.

---

## 4. Image Management

1. Keep original high-resolution photos sorted inside `media files/<collection>/<subcategory>/`.
2. Run the WebP optimizer (`pip install pillow` once if not installed):
   ```bash
   npm run optimize-images
   ```
3. All assets are resized cleanly (max 1400px longest side) and saved as `.webp` under `public/images/products/`.
4. Reference paths in `src/data/products.ts` using root-relative `/images/...` paths.

---

## 5. Marketplace Link Updates

- **Per Product (`src/data/products.ts`):** Set `amazonUrl` and/or `flipkartUrl` on a product, or override per colour/option inside `variants[]`.
- **Storefront Footer Links (`src/config/site.ts`):** Optionally set `siteConfig.marketplaces.amazonStoreUrl` and `flipkartStoreUrl`.
- **Fallback Behaviour:** Marketplace buttons only render when their real listing URL is present. Missing links are automatically hidden (never replaced with generic homepage links), and products without live URLs yet display an availability note linking to `@lovybee.co.in`.

---

## 6. Theme & Brand Customization

- **Collection Palettes:** Edit CSS variables for `:root`, `[data-theme="beauty"]`, and `[data-theme="3d"]` in `src/app/globals.css`.
- **Typography:** Configured in `src/app/layout.tsx` (`Fraunces` for display headings, `Plus Jakarta Sans` for UI and body text).
- **Announcement Bar, Contact Channels & Legal Copy:** Edit `src/config/site.ts`.
- **Contact Form Endpoint:** Set `NEXT_PUBLIC_CONTACT_FORM_ENDPOINT` (such as a Formspree or Web3Forms endpoint) in `.env.local` or your hosting/CI environment variables to activate live static form submissions. When left blank, the Contact page transparently routes visitors to Instagram or email without faking form delivery.

---

## 7. Production Build Generation

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

The static build outputs a self-contained site into **`out/`**:
- `out/index.html`
- `out/shop/index.html`
- `out/3d-creations/index.html`
- `out/beauty-lifestyle/index.html`
- `out/products/<slug>/index.html`
- `out/about/index.html`, `out/contact/index.html`, `out/privacy-policy/index.html`, `out/terms/index.html`
- `out/404.html`, `out/sitemap.xml`, `out/robots.txt`, `out/.htaccess`

You can preview the exact production export locally with:

```bash
npx serve out
```

---

## 8. Vercel Deployment (Optional Previews / Hosting)

1. Push the repository to GitHub.
2. Import the project in **Vercel**.
3. Leave the **Next.js** framework preset intact (`npm run build`). Vercel automatically detects `output: "export"` and serves the static build cleanly without code changes.
4. Optionally configure `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_CONTACT_FORM_ENDPOINT` in **Project Settings → Environment Variables**.

---

## 9. Manual Hostinger Deployment (`public_html`)

1. Run `npm run build` locally to generate `out/`.
2. Open **Hostinger hPanel → Files → File Manager** (or connect with FileZilla over FTPS).
3. Navigate to `public_html/` and remove any default placeholder file (e.g. `default.php`).
4. Upload **the entire contents of `out/`**—including hidden `.htaccess`—directly into `public_html/`.
5. Confirm direct refreshes work on nested routes such as `/shop/`, `/3d-creations/`, and `/products/botanical-leaf-translucent-table-lamp/`.

---

## 10. Temporary GitHub Pages Hosting (Source: GitHub Actions)

You can preview and share the site temporarily on GitHub Pages (`https://akshhq.github.io/Lovybee/`) with zero extra configuration:

1. Push your code to the `main` branch on GitHub.
2. In your GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. The workflow `.github/workflows/deploy-github-pages.yml` automatically:
   - Sets `NEXT_PUBLIC_BASE_PATH` and `NEXT_PUBLIC_SITE_URL` from your GitHub Pages URL (handling `/Lovybee/` subpaths cleanly for routes, `_next` bundles, and images).
   - Creates `out/.nojekyll` so `_next/` static assets load properly.
   - Uploads `out/` and publishes it to GitHub Pages.

> **Note:** Until you configure Hostinger FTP secrets below, `.github/workflows/deploy-hostinger.yml` safely skips the Hostinger upload step instead of failing on pushes to `main`.

---

## 11. Automated GitHub-to-Hostinger Deployment

This repository includes three GitHub Actions workflows:

- **`.github/workflows/ci.yml`** — Runs `typecheck`, `lint`, `test`, `build`, and artifact checks on pushes and pull requests.
- **`.github/workflows/deploy-github-pages.yml`** — Publishes `out/` to GitHub Pages on pushes to `main` (or manual `workflow_dispatch`).
- **`.github/workflows/deploy-hostinger.yml`** — Validates, builds `out/`, and deploys to Hostinger via FTPS on pushes to `main` once Hostinger FTP secrets are added.

### Required GitHub Configuration

In your GitHub repository, go to **Settings → Secrets and variables → Actions**:

**Repository Secrets:**
- `HOSTINGER_FTP_SERVER` — Hostinger FTP hostname or server IP from hPanel (`Files → FTP Accounts`)
- `HOSTINGER_FTP_USERNAME` — Your Hostinger FTP username
- `HOSTINGER_FTP_PASSWORD` — Your Hostinger FTP password
- `HOSTINGER_FTP_PORT` *(optional)* — Defaults to `21`
- `HOSTINGER_FTP_REMOTE_DIR` *(optional)* — Defaults to `/`; set to `public_html/` if your FTP account logs into your home root rather than directly inside `public_html`

**Repository Variables *(optional)*:**
- `NEXT_PUBLIC_SITE_URL` — Production URL (e.g. `https://lovybee.co.in`)
- `NEXT_PUBLIC_CONTACT_FORM_ENDPOINT` — Static contact form endpoint URL if enabled

---

## 12. Custom Domain Configuration

- **Hostinger:** Link your domain in **hPanel → Domains**, enable SSL and **Force HTTPS** under **Security → SSL**, and ensure `NEXT_PUBLIC_SITE_URL` matches your canonical `https://` domain so `sitemap.xml`, `robots.txt`, and Open Graph tags match production.
- **Vercel:** Add your domain in **Project Settings → Domains** and configure the DNS `A` / `CNAME` records provided by Vercel.
