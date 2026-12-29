// Run on the final unconfigured local export. Never echo matching content.
import { existsSync, lstatSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

if(process.env.NEXT_PUBLIC_LOVYBEE_LOCAL_SAMPLE==="1" || process.env.NEXT_PUBLIC_WOO_MODE || process.env.NEXT_PUBLIC_WOO_TEST_ORIGIN || process.env.NEXT_PUBLIC_WOO_TEST_MAP || ((process.env.NEXT_PUBLIC_WOO_CATALOG_MODE || process.env.NEXT_PUBLIC_WOO_CATALOG_ORIGIN) &&
  !(process.env.NEXT_PUBLIC_WOO_CATALOG_MODE==="production-read" && process.env.NEXT_PUBLIC_WOO_CATALOG_ORIGIN==="https://store.lovybee.com"))) throw Error("Refusing local/test commerce export");
const names = new Set();
const failures = new Set();
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");
const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/+$/, "");
const media = /^(?:images\/[\w/-]+\.webp|(?:favicon|apple-touch-icon)\.png)$/;
const next = /^_next\/static\/[\w./-]+\.(?:css|js|woff2?)$/;
const page = /^(?:[\w$.-]+\/)*(?:index\.html|index\.txt|__PAGE__\.txt|__next\.[\w$.-]+\.txt)$/;
const patterns = {
  intake: /offer_price_inr|minimum_price_inr|maximum_price_inr|original_backup_member|source_description|LBGNSH|LBHS1/i,
  geometry: /\.(?:glb|gltf|obj|mtl|fbx|usd[acz]?|3ds|ply|dae|f3d|cad|dwg|dxf|scad|3dm|3mf|stl|blend\d*|ste?p|sldprt|sldasm|iges|igs)\b/i,
  credential: /(?:ck|cs)_[a-f0-9]{40}|-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:shp(?:at|ca|pa|ss)|rzp_(?:live|test))_[a-z\d]{8,}|AKIA[A-Z0-9]{16}|gh[pousr]_[a-zA-Z0-9]{20,}|(?:admin[_-]?token|api[_-]?secret|webhook[_-]?secret|client[_-]?secret|smtp[_-]?password|ship(?:rocket|kia)[_-]?token)["'\\\s]*[:=]|Bearer [a-z0-9_.-]{16,}/i,
  customer: /[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}|(?:shippingAddress|billingAddress|customerEmail|customerPhone|orderStatusUrl)["'\\\s]*:/i,
  private: /(?:https?:\/\/(?:localhost|127\.0\.0\.1|10\.\d+\.|192\.168\.|admin\.shopify\.com|api\.razorpay\.com|apiv2\.shiprocket\.in)|[a-z]:\\+Clg\\+|file:\/\/\/(?!\$\{encodeURIComponent\()|\/\.env\b|\.git\/|sourceMappingURL=|gid:\/\/shopify\/Cart\/)/i,
  fixture: /type=bag|enquiry bag|add to enquiry|review your enquiry|staging\.example\.test|TEST-WHITE|TEST-BLUE|Sample Customer|DEMO-LB-|12 Sample Street|Sign in with demo account|checkout\.invalid|isolated-fixture|fixture-spiral|turntable-test|test-only\/|gid:\/\/shopify\/ProductVariant\/\d+|[a-z0-9-]+\.myshopify\.com/i,
};

function checkProjectPage(html) {
  // Check local links at the root or an explicitly configured base path.
  for (const [tag] of html.matchAll(/<(?:a|img|source|link|script)\s[^>]*>/gi)) {
    if (tag.includes('rel="preconnect"')) continue;
    for (const [, attribute, value] of tag.matchAll(/\s(href|src|srcset)="([^"]*)"/gi)) {
      const urls = attribute.toLowerCase() === "srcset"
        ? value.split(",").map(candidate => candidate.trim().split(/\s+/)[0])
        : [value];
      for (const url of urls) {
        if (!url.startsWith("/")) continue;
        const pathname = url.split(/[?#]/, 1)[0];
        if (!pathname.startsWith(basePath + "/")) {
          failures.add("URL outside project path");
          continue;
        }
        const target = pathname.slice(basePath.length + 1);
        if (!existsSync(join("out", target, pathname.endsWith("/") ? "index.html" : ""))) {
          failures.add("missing internal link or asset");
        }
      }
    }
  }
}

function visit(path) {
  const file = join("out", path);
  const stat = lstatSync(file);
  if (stat.isSymbolicLink() || path.split("/").some(p => p.startsWith("."))) {
    failures.add("hidden path or symbolic link");
    return;
  }
  if (stat.isDirectory()) {
    for (const name of readdirSync(file)) visit(path ? path + "/" + name : name);
    return;
  }
  if (!stat.isFile() || names.has(path.toLowerCase())) {
    failures.add("duplicate or special file");
    return;
  }
  names.add(path.toLowerCase());
  if (!media.test(path) && !next.test(path) && !page.test(path)
    && !["robots.txt", "sitemap.xml", "llms.txt", "llms-full.txt", "404.html"].includes(path)) failures.add("unexpected file");
  const data = readFileSync(file);
  const head = data.toString("latin1", 0, 12);
  if (path.endsWith(".webp") && !(head.startsWith("RIFF") && head.endsWith("WEBP"))
    || path.endsWith(".png") && !head.startsWith("\x89PNG\r\n\x1a\n")
    || path.endsWith(".woff") && !head.startsWith("wOFF")
    || path.endsWith(".woff2") && !head.startsWith("wOF2")) failures.add("invalid media");
  if (media.test(path) && !data.equals(readFileSync(join("public", path)))) failures.add("media differs");
  // Compressed bitstreams contain random short matches. Scan printable
  // runs in binary assets and all bytes of HTML, payloads and scripts.
  const raw = data.toString("latin1");
  if (path.endsWith(".html")) {
    checkProjectPage(raw);
    if (process.env.LB_INDEX_APPROVED!=="1" && !/name="robots" content="noindex/i.test(raw))
      failures.add("missing default noindex");
    const main=raw.match(/<main\b[\s\S]*?<\/main>/)?.[0]??"";
    if(["shop/index.html","lifestyle/collection/index.html","skin-care-beauty/collection/index.html"].includes(path)
       && (!main.includes("<article")||!main.includes('href="'+basePath+'/products/')))
      failures.add("catalogue missing from initial HTML");
    if(/^products\/[^/]+\/index\.html$/.test(path)&&(!main.includes("<h1")||!main.includes("<img")))
      failures.add("product missing from initial HTML");
  }
  if (path.endsWith(".webp")) {
    let offset = 12;
    while (offset + 8 <= data.length) {
      const chunk = raw.slice(offset, offset + 4);
      if (!["VP8 ", "VP8L", "VP8X", "ALPH", "ICCP"].includes(chunk)) failures.add("WebP metadata");
      const length = data.readUInt32LE(offset + 4);
      offset += 8 + length + length % 2;
    }
    if (offset !== data.length) failures.add("WebP trailer");
  }
  const text = /\.(?:webp|png|woff2?)$/.test(path)
    ? (raw.match(/[\x20-\x7e]{16,}/g) ?? []).join("\n") : raw;
  for (const [kind, re] of Object.entries(patterns)) {
    if (re.test(text)) failures.add(kind);
  }
}

visit("");
if (basePath) {
  if (!site.startsWith("https://") || new URL(site).pathname !== basePath
    || !readFileSync("out/index.html", "utf8").includes('rel="canonical" href="' + site + '/"')
    || !readFileSync("out/sitemap.xml", "utf8").includes("<loc>" + site + "/</loc>")) {
    failures.add("project HTTPS URL or sitemap");
  }
}
for (const path of ["index.html", "_next/static", "images/catalogue", "products", "sitemap.xml"]) {
  if (!existsSync(join("out", path))) failures.add("missing required output");
}
if (failures.size) throw Error("Review export for " + [...failures].join(", "));
console.log("Checked %d static files. No flagged paths or content patterns.", names.size);
