# LovyBee upload file — build, package and deploy safely

This guide is for the **original LovyBee project** and the **static Path 1 launch**. Read TODO.md for implementation and PRODUCTION-RUNBOOK.md for launch checks. Nothing in this guide authorises buying a plan, changing live DNS or publishing before LovyBee approves.

## Codex brief: prepare the upload ZIP, do not deploy

Copy this prompt into Codex from the **original LovyBee project folder**:

> Read UPLOAD-FILE.md, TODO.md, and PRODUCTION-RUNBOOK.md. Build and prepare one local Server Planet upload ZIP for the approved static Path 1 release. Do not deploy, change DNS, commit, push, enable payments, or upload the ZIP. Use the checks below; if any check fails or you can't verify it, stop and tell me what is blocked without exposing secrets.

### Build settings and secrets

- Next.js reads local build settings before generating `out/`. Server Planet File Manager serves the generated files and does not read `.env` or inject variables into a static build. If public settings change, rebuild and repackage.
- Allow only site/domain settings and storefront credentials explicitly documented by Shopify as **public** for browser use, if needed. Treat every `NEXT_PUBLIC_*` value, generated JSON and page payload as public. Use root-domain base path for the custom domain and the approved production store URL.
- Razorpay payment configuration belongs in Shopify's approved checkout integration. Shiprocket credentials belong in the approved connector or the provider dashboard. Never put Shopify Admin/private tokens, client secrets, Razorpay secrets, Shiprocket tokens, SMTP passwords or signing keys in frontend code, local variables used by the static build, the ZIP, logs, or chat. Don't request real secrets for this packaging job.
- Only a running backend reads runtime secrets. If a backend is separately approved, use the host's private app settings (cPanel Application Manager only if enabled) or a managed secret configuration; never put an environment file under the document root. Private API work is not part of producing this ZIP.

### Release gates — stop on failure

1. Confirm the exact project folder, intended branch, approved store mode and domain. Preserve uncommitted work. Run the existing lint, typecheck, test and build scripts, then verify this run produced a fresh static `out/`; do not package stale output after a failed build. A draft lacking the approved commerce flow is not a production package.
2. Stage a **new, isolated copy of public build output only** outside the repo and outside `out/`. Copy only files required to serve the site: exported pages and required Next.js route payloads, runtime JS/CSS, fonts, and approved public media. The ZIP itself stays outside `out/`. Do not archive the workspace, the source tree or dependencies. Skip unneeded debug/source maps; identify required build files instead of silently dropping them. If an unfamiliar asset is required, stop and ask before adding it.
3. Inspect filenames **and contents** of the staged output. Reject hidden config, `.env*`, Git metadata, repository source, private keys/certificates, backups/logs, contracts, customer data, drafts/internal Markdown, source maps, unrelated files, and original 3D source files or links to them. Exclude CAD/STL/3MF/STEP/GLB/GLTF files; only approved rendered views may be public for the 360° preview. Check text payloads and known generated formats for accidental private keys, credentials, customer data, internal URLs and private asset references. Use a local secret scanner where available, plus a targeted review; do not copy values into logs or send files to an external scanner. Review possible findings before releasing anything. Absence of a scanner finding is not a guarantee.
4. Create one ZIP from inside the reviewed staging directory, so **`index.html` is on the first level**, not under another `out/` folder. Reopen the actual ZIP. Verify its manifest matches the approved staging manifest, entries use relative paths, there are no symlinks, absolute names, traversal entries or case-colliding files, and archive integrity passes. Recheck the final entries and confirm the ZIP contains no other archives. Print only the ZIP location, size, SHA-256 checksum, commit or working-tree state, and pass/fail results without revealing credentials.
5. Keep the production ZIP private until manual upload. Upload and extract only in the verified cPanel document root; remove the uploaded ZIP from the web root after extraction. Test staging before promoting live. Never call a ZIP “100% secure”; state what you verified and stop if checkout or leak checks are incomplete.

> First-meeting draft: Neither option is selected or approved yet. Confirm the design direction, exact launch listings and variants, account owners and provider fees, delivery rules, and scope in writing before buying services, going live or accepting real orders.

**Testing only until approved.** Use mock or provider test credentials. A staging ZIP is not production approval; stop before a production ZIP, DNS change, payment, or dispatch unless the correct release has been approved.

**Build vs. runtime:** Server Planet serves static build files. Uploading the release does not call any API. After a visitor opens LovyBee, browser JavaScript calls only the public Shopify Storefront API for live product data and cart actions. Data fetched only at build time stays fixed until the next build; render current price and availability in the browser and let Shopify validate the final total at checkout. Configure Razorpay in Shopify checkout and Shiprocket via the approved store integration; keep all private credentials out of the static build.

## 1. Understand what gets hosted

| Part | Where it runs |
|---|---|
| Public website | Server Planet serves the built HTML, CSS, JS and public images. It never executes the TSX source. |
| Products, cart, checkout, customer and order records | Shopify Storefront API and hosted checkout. The browser can fetch public store data, but Shopify validates the actual checkout total. |
| Payment and delivery | Razorpay via the approved checkout connection; Shiprocket via Shopify order sync. Use the private provider order-status or tracking link for launch. |
| Backend, when required | A separate server process, not a folder of HTML. Path 1 does not need a custom backend if the platform's checkout and tracking are sufficient. Path 2 needs a server, database, protected admin and HTTPS webhook endpoints. |

WHM is where you manage the reseller account and create client cPanel accounts. **cPanel File Manager inside the LovyBee account** is where you upload the website. Give LovyBee its own account, enable MFA and verify the hosting plan and access before paying or promising support.

### Coming from Vercel

Vercel connects to GitHub, builds the project after a push and creates preview URLs. On the Server Planet reseller plan the normal starting point is a cPanel account: you build the site, upload the built files to the document root, point your own domain or staging subdomain at it, then verify HTTPS. Pushing to GitHub alone will not update the Server Planet copy unless deployment automation is configured.

After one verified manual deployment, you can use GitHub Actions to build and publish only the static output over a supported transfer method, with protected secrets and a production approval. cPanel also documents Git Version Control deployment using a deployment configuration; check the plan enables the required features first. Don't expose the Git checkout in the document root. Neither approach automatically gives you Vercel-style per-branch previews; use a staging subdomain unless you explicitly set up previews.

[Vercel Git deployments](https://vercel.com/docs/git) · [cPanel Git deployment](https://docs.cpanel.net/knowledge-base/web-services/guide-to-git-deployment/)

## 2. Build a clean release on your PC

1. Open `D:\Clg\Client Work\LovyBee` and confirm the correct Git branch and that you are using the reviewed Shopify integration. Keep any existing work and do not publish a test store by accident.
2. Verify the project still uses `output: "export"` in `next.config.ts`. For a root domain install, keep `NEXT_PUBLIC_BASE_PATH` empty rather than using the old GitHub Pages project prefix. Set `NEXT_PUBLIC_SITE_URL` for the intended site. Only public config belongs in `NEXT_PUBLIC_*`; never put private Shopify, Razorpay, courier or email keys there.
3. From the project directory, install from the checked-in lockfile and run the project's checks. In PowerShell:

   ```powershell
   npm ci
   npm run lint
   npm run typecheck
   npm test
   $env:NEXT_PUBLIC_BASE_PATH = ''
   $env:NEXT_PUBLIC_SITE_URL = 'https://lovybee.co.in'
   npm run build
   ```

   Stop if any command fails. Use the supported Node version listed by the project and its dependencies; do not bypass a failed check. For separate staging, build with the intended staging config and prevent indexing. 
4. Confirm `out\index.html` exists, with `_next\`, public images and nested product pages. Inspect the exported files for secrets, sensitive documents and printable assets. Zip **the contents of `out`**, not the `out` folder itself. At the root of the ZIP you should see `index.html`, not `out/index.html`. Don't zip the source tree, node_modules, .git, .env files, Word documents, or any original 3D models.

## 3. Upload to cPanel without breaking the live site

1. Sign into the LovyBee **cPanel** account. Under **Domains**, check the actual **Document Root** for the target domain. For the account's primary domain it is normally `public_html`; a staging subdomain or add-on domain can use a different directory.
2. Do the first upload to a **private staging subdomain** or an approved preview first. In **File Manager**, go to the staging document root, upload the ZIP and **Extract** there. Confirm that `index.html`, `_next/` and product folders sit directly in the document root. Remove the ZIP from the web root after extraction. Do not overwrite unrelated files or maintenance/DNS verification files.
3. For launch, keep a private copy of the previous known-good site outside the public document root. Verify your live document root and promote the tested release only after approval. Upload assets before switching to the new HTML, or use the host's supported staged release method. Do not bulk-delete the live root.
4. To point the domain, first find out who controls authoritative DNS. Use the host's actual DNS targets; don't guess an IP or change nameservers just because you bought hosting. Preserve MX, SPF/DKIM, DMARC and verification records. Follow Shopify's verified configuration separately if a checkout/order-status subdomain is needed; don't point the same hostname at two services.
5. Once the domain resolves to the host, use cPanel **SSL/TLS Status / AutoSSL** or the host's supported certificate workflow. Verify the certificate for every hostname used before turning on HTTPS redirects. Check apex/www canonical routing and that production indexed URLs match the real website.

## 4. Verify and recover

- Open the site on a signed-out phone and desktop. Check the homepage, both collections, direct product URLs, images, browser back navigation and refresh. Nested routes should open directly; don't redirect every URL to the homepage just to make refresh work.
- If there is a blank page or missing styling, first check for a wrong document root, an extra `out/` directory level, missing `_next` files, a GitHub Pages base path still baked into the build, browser caching or HTTP/HTTPS mixed content. If a route is missing, check it was actually generated by the static build.
- Test one cart to checkout, confirm order and stock in Shopify, check the paid order reaches Shiprocket, and verify the private tracking link. Don't enable ads or book a real courier pickup during testing without approval.
- For updates, rebuild and upload a new reviewed release, keeping the last good one privately. If anything breaks, restore its HTML **and matching assets** together. If payment or shipment status is unclear, pause the affected flow and reconcile the provider's records before retrying or dispatching.

## If a real backend is needed later

A custom Node/TypeScript API must be deployed as an application with HTTPS, server-side secrets, logs, webhook verification, a database and backups. You don't upload it to `public_html` and expect it to run. A secure owner dashboard can share the same backend and database; `admin.lovybee.co.in` is an address, not a separate server. Use Server Planet for the static storefront, confirm the exact hosting plan if considering its Node runtime, or choose a supported paid managed backend with no idle-sleep requirement. Don't start this work merely to show hosted order tracking.

**References:** [Server Planet reseller plans](https://www.serverplanet.in/reseller-hosting) · [cPanel Domains](https://docs.cpanel.net/cpanel/domains/domains/) · [cPanel File Manager](https://docs.cpanel.net/cpanel/files/file-manager/) · [cPanel SSL/TLS Status](https://docs.cpanel.net/cpanel/security/ssl-tls-status/) · [Next.js static exports](https://nextjs.org/docs/app/guides/static-exports)
