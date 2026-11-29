# Lovy Bee — Official Product Catalogue Website

A static, zero-backend Next.js storefront for **Lovy Bee** (`@lovybee.co.in`), showcasing **3D Creations** and **Beauty & Lifestyle** collections with direct redirection to Amazon and Flipkart listings.

Built with `output: "export"` and `trailingSlash: true` so the exact same codebase runs cleanly on **Hostinger shared hosting (`public_html/`)** and **Vercel**.

---

## Tech Stack

- **Framework:** Next.js App Router + TypeScript (`output: "export"`)
- **Styling:** Tailwind CSS v4 + CSS variable collection themes (`default`, `beauty`, `3d`)
- **Animations:** Motion (`motion/react`) respecting `prefers-reduced-motion`
- **Icons:** Lucide React
- **Images:** Pre-optimized local WebP assets in `public/images/` (`images: { unoptimized: true }`)

---

## 1. Local Development

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Create local environment file
cp .env.example .env.local

# 3. Start development server
npm run dev
```

Open `http://localhost:3000`.

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Next.js development server |
| `npm run build` | Generate complete static site in `out/` |
| `npm run typecheck` | Run TypeScript compiler check (`tsc --noEmit`) |
| `npm run lint` | Run ESLint across the repository |
| `npm test` | Run catalogue filtering/visibility unit tests |
| `npm run optimize-images` | Re-convert `logo.jpg` and `media files/` to `public/images/` `.webp` |

---

## 2. Project Structure

```text
├── .github/workflows/
│   ├── ci.yml                     # PR & push build, lint, typecheck, and out/ verification
│   └── deploy-hostinger.yml       # Automated FTPS deployment of out/ to Hostinger
├── media files/                   # Sorted original client photography (source archive)
├── public/
│   ├── .htaccess                  # Hostinger Apache/LiteSpeed rules (404, trailing slash, caching)
│   ├── favicon.png
│   ├── apple-touch-icon.png
│   └── images/                    # Optimized WebP brand & product images served by the site
├── scripts/
│   └── optimize-images.py         # Python Pillow WebP converter & screenshot-bar cropper
└── src/
    ├── app/                       # App Router static routes + sitemap.ts, robots.ts, not-found.tsx
    ├── components/                # Navbar, Footer, ProductCard, ProductGallery, CatalogExplorer, ContactForm
    ├── config/
    │   ├── site.ts                # Brand copy, announcement bar, Instagram, contact info, disclaimers
    │   ├── categories.ts          # 3D Creations & Beauty & Lifestyle collection metadata & subcategories
    │   └── navigation.ts          # Top navbar, mega-menu & footer navigation links
    ├── data/
    │   └── products.ts            # Centralized product catalogue (16 initial products)
    ├── lib/
    │   ├── catalog.ts             # Search, filter, sort, related products, and visibility helpers
    │   └── seo.ts                 # Metadata, Open Graph, canonical URL & JSON-LD builders
    └── types/
        └── catalog.ts             # TypeScript interfaces for products, variants, categories
```

---

## 3. Product Addition and Modification

All product entries live in a single file: **`src/data/products.ts`**.

To add a new product:
1. Add its WebP image(s) to `public/images/products/<collection>/<subcategory>/`.
2. Append a new `Product` object to `products` in `src/data/products.ts` with a unique `id` and `slug`.
3. Set `visible: true` to publish (`visible: false` hides it from all pages, filters, and `sitemap.xml`).
4. Run `npm run typecheck && npm run build`. Next.js automatically generates `/products/<your-slug>/index.html` via `generateStaticParams()`.

To update or remove a product: edit or remove its entry (or set `visible: false`) in `src/data/products.ts` and rebuild.

---

## 4. Image Management

1. Store original photos sorted inside `media files/` (or drop new WebP files directly into `public/images/products/...`).
2. Run `npm run optimize-images` (requires Python 3 + Pillow: `pip install pillow`) to generate crisp `max-1400px` `.webp` images inside `public/images/`.
3. Reference paths in `src/data/products.ts` starting with `/images/...` (e.g. `/images/products/3d-creations/lamps-lighting/botanical-leaf-lamp-01.webp`).

---

## 5. Marketplace Link Updates

Each product in `src/data/products.ts` supports optional:
- `amazonUrl`: Direct Amazon product listing URL
- `flipkartUrl`: Direct Flipkart product listing URL
- Variant-level `amazonUrl` / `flipkartUrl` inside `variants[]` (overrides the product URL when that colour/option is selected)

Store-wide Amazon/Flipkart storefront links (shown in the footer if set) live in `src/config/site.ts` under `siteConfig.marketplaces`.

> **Behaviour when links are empty:** Missing marketplace buttons are automatically hidden (never replaced with generic homepage links). When neither link is set yet, the product page shows a clean availability notice linking to `@lovybee.co.in`.

---

## 6. Theme & Brand Customization

- **Collection & Brand Colours:** Edit `:root`, `[data-theme="beauty"]`, and `[data-theme="3d"]` custom properties in `src/app/globals.css`.
- **Announcement Bar, Social, Contact & Legal Disclaimers:** Edit `src/config/site.ts`.
- **Collection Copy & Subcategories:** Edit `src/config/categories.ts`.
- **Contact Form Submission:** Set `NEXT_PUBLIC_CONTACT_FORM_ENDPOINT` (e.g. a Web3Forms or Formspree endpoint URL) in `.env.local` or GitHub Repository Variables to enable live static form submissions.

---

## 7. Production Build Generation

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

This generates the complete, self-contained static website inside **`out/`**, including:
- `out/index.html`
- `out/shop/index.html`
- `out/3d-creations/index.html`
- `out/beauty-lifestyle/index.html`
- `out/products/<slug>/index.html`
- `out/about/index.html`, `out/contact/index.html`, `out/privacy-policy/index.html`, `out/terms/index.html`
- `out/404.html`, `out/sitemap.xml`, `out/robots.txt`, `out/.htaccess`

---

## 8. Vercel Deployment (Optional Previews / Hosting)

1. Push the repository to GitHub.
2. Import the repository into **Vercel**.
3. Keep the default Next.js build settings (`npm run build`)—or set Output Directory to `out`. Vercel automatically serves the static export cleanly without any code changes.
4. Optionally add `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_CONTACT_FORM_ENDPOINT` under **Project Settings → Environment Variables**.

---

## 9. Manual Hostinger Deployment (`public_html`)

1. Run `npm run build` locally to produce the `out/` folder.
2. Log in to **Hostinger hPanel → Files → File Manager** (or connect via FileZilla FTPS).
3. Open `public_html/` and remove any default `default.php` placeholder.
4. Upload **all contents inside `out/`** (including hidden `.htaccess`) directly into `public_html/`.
5. Verify your site loads at your domain and test refreshing nested routes like `/shop/` and `/products/botanical-leaf-translucent-table-lamp/`.

---

## 10. Automated GitHub-to-Hostinger Deployment

The workflow `.github/workflows/deploy-hostinger.yml` automatically validates, builds `out/`, and deploys to Hostinger on every push to `main`.

### Setup Steps
1. In **Hostinger hPanel → Files → FTP Accounts**, create or copy your FTP credentials (Host/IP, Username, Password, Port `21`).
2. In your GitHub repository, open **Settings → Secrets and variables → Actions**.
3. Add the following **Repository Secrets**:
   - `HOSTINGER_FTP_SERVER` — e.g. `ftp.yourdomain.com` or Hostinger server IP
   - `HOSTINGER_FTP_USERNAME` — your Hostinger FTP username (often scoped to `public_html`)
   - `HOSTINGER_FTP_PASSWORD` — your Hostinger FTP password
   - `HOSTINGER_FTP_PORT` *(optional)* — defaults to `21`
   - `HOSTINGER_FTP_REMOTE_DIR` *(optional)* — defaults to `/`; set to `public_html/` if your FTP account logs into the parent home directory instead of `public_html` directly
4. Optionally add **Repository Variables**:
   - `NEXT_PUBLIC_SITE_URL` — e.g. `https://lovybee.co.in`
   - `NEXT_PUBLIC_CONTACT_FORM_ENDPOINT` — static form endpoint URL if enabled

---

## 11. Custom Domain Configuration

1. **Hostinger:** Point your domain in **Domains → Connect/Manage**, enable **Force HTTPS** and free SSL in **Security → SSL**. Ensure `NEXT_PUBLIC_SITE_URL` matches your live `https://` domain so `sitemap.xml`, `robots.txt`, and canonical tags point to the right URL.
2. **Vercel:** Add your custom domain in **Project Settings → Domains** and update your DNS `A` / `CNAME` records as instructed by Vercel.
#   L o v y b e e  
 