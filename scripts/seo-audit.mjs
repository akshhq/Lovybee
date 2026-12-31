// Dependency-free SEO, AEO, GEO & LLMO audit for measured Next.js HTTP responses.
// Usage: node scripts/seo-audit.mjs --mode=audit|validate|sitemap
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, posix } from "node:path";

const args = process.argv.slice(2);
const modeArg = args.find((a) => a.startsWith("--mode="))?.split("=")[1] ?? "audit";
const OUT_DIR = ".next/lovybee-http";
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://lovybee.com").replace(/\/+$/, "");
const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");
const EXPECT_NOINDEX_PATHS = new Set([
  "/privacy-policy/", "/terms/", "/shipping-returns/",
  "/cart/",
  "/checkout/",
  "/account/",
  "/account/profile/",
  "/wishlist/",
  "/product/",
]);
const ERROR_ROUTES = new Set(["/404.html", "/404/", "/_not-found/"]);
const SKIP_SITEMAP_CHECK_ALLOW_NOINDEX = process.env.LB_INDEX_APPROVED !== "1";

if (!existsSync(OUT_DIR)) {
  console.error(`Missing "${OUT_DIR}/" directory. Run a production build first.`);
  process.exit(1);
}

function collectHtmlFiles(dir, rel = "") {
  const results = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const relPath = rel ? posix.join(rel, entry) : entry;
    const st = statSync(full);
    if (st.isDirectory()) {
      if (entry.startsWith("_next")) continue;
      results.push(...collectHtmlFiles(full, relPath));
    } else if (entry === "index.html" || (rel === "" && entry === "404.html")) {
      results.push(relPath);
    }
  }
  return results.sort();
}

function routeFromHtml(relPath) {
  if (relPath === "index.html") return "/";
  if (relPath === "404.html") return "/404.html";
  return "/" + relPath.replace(/index\.html$/, "");
}

function decodeHtml(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractAttr(tag, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`, "i");
  const m = tag.match(re);
  return m ? decodeHtml(m[1]) : null;
}

function extractMeta(html, attrName, attrValue) {
  const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
  for (const tag of tags) {
    const val = extractAttr(tag, attrName);
    if (val && val.toLowerCase() === attrValue.toLowerCase()) {
      return extractAttr(tag, "content");
    }
  }
  return null;
}

function extractCanonical(html) {
  const tags = html.match(/<link\b[^>]*>/gi) ?? [];
  for (const tag of tags) {
    const rel = extractAttr(tag, "rel");
    if (rel && rel.toLowerCase() === "canonical") {
      return extractAttr(tag, "href");
    }
  }
  return null;
}

function extractTitle(html) {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return m ? decodeHtml(m[1]) : null;
}

function extractH1s(html) {
  const stripped = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[\s\S]*?<\/style>/gi, "");
  const matches = [...stripped.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  return matches.map((m) =>
    decodeHtml(
      m[1]
        .replace(/<img\b[^>]*alt="([^"]*)"[^>]*>/gi, "$1 ")
        .replace(/<[^>]+>/g, " "),
    ),
  );
}

function extractJsonLd(html) {
  const matches = [
    ...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi),
  ];
  return matches.map((m) => m[1].trim());
}

function extractInternalLinks(html) {
  const stripped = html.replace(/<script\b[\s\S]*?<\/script>/gi, "");
  const links = new Set();
  for (const m of stripped.matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi)) {
    const raw = m[1].trim();
    if (
      !raw ||
      raw.startsWith("#") ||
      raw.startsWith("mailto:") ||
      raw.startsWith("tel:") ||
      raw.startsWith("http://") ||
      raw.startsWith("https://")
    ) {
      continue;
    }
    let path = raw.split(/[?#]/, 1)[0];
    if (BASE_PATH && path.startsWith(BASE_PATH)) {
      path = path.slice(BASE_PATH.length) || "/";
    }
    if (!path.startsWith("/")) continue;
    links.add(path);
  }
  return [...links];
}

function extractContentImgs(html) {
  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  const scope = (mainMatch ? mainMatch[1] : html).replace(/<dialog\b[\s\S]*?<\/dialog>/gi, "");
  const tags = scope.match(/<img\b[^>]*>/gi) ?? [];
  return tags.map((tag) => ({
    src: extractAttr(tag, "src"),
    alt: extractAttr(tag, "alt"),
    ariaHidden: extractAttr(tag, "aria-hidden"),
  }));
}

function parseSitemap(xml) {
  const entries = [];
  for (const m of xml.matchAll(/<url>([\s\S]*?)<\/url>/gi)) {
    const block = m[1];
    const loc = block.match(/<loc>([^<]+)<\/loc>/i)?.[1]?.trim();
    const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/i)?.[1]?.trim() ?? null;
    const imageCount = (block.match(/<image:loc>/gi) ?? []).length;
    if (loc) entries.push({ loc, lastmod, imageCount });
  }
  return entries;
}

function runSitemapReport() {
  const sitemapPath = join(OUT_DIR, "sitemap.xml");
  if (!existsSync(sitemapPath)) {
    console.error("ERROR: sitemap.xml is missing.");
    return false;
  }
  const xml = readFileSync(sitemapPath, "utf8");
  const entries = parseSitemap(xml);
  const seen = new Set();
  const dups = [];
  for (const entry of entries) {
    if (seen.has(entry.loc)) dups.push(entry.loc);
    seen.add(entry.loc);
  }
  const withLastmod = entries.filter((e) => e.lastmod).length;
  const totalImages = entries.reduce((sum, e) => sum + e.imageCount, 0);

  console.log(`Sitemap: ${entries.length} URLs, ${withLastmod} with lastmod, ${totalImages} image references`);
  for (const entry of entries) {
    console.log(
      `  - ${entry.loc}${entry.lastmod ? ` (lastmod: ${entry.lastmod})` : ""}${
        entry.imageCount ? ` [${entry.imageCount} img]` : ""
      }`,
    );
  }
  if (dups.length) {
    console.error(`ERROR: Duplicate sitemap URLs: ${dups.join(", ")}`);
    return false;
  }
  if (SKIP_SITEMAP_CHECK_ALLOW_NOINDEX !== (entries.length === 0)) {
    console.error("ERROR: Sitemap contents disagree with approval.");
    return false;
  }
  return true;
}

if (modeArg === "sitemap") {
  process.exit(runSitemapReport() ? 0 : 1);
}

const errors = [];
const warnings = [];
const htmlFiles = collectHtmlFiles(OUT_DIR);
const routes = new Map();
const inboundLinks = new Map();
const titles = new Map();
const descriptions = new Map();

let jsonLdBlocksTotal = 0;
let schemaIdsDefined = 0;

for (const rel of htmlFiles) {
  const route = routeFromHtml(rel);
  const html = readFileSync(join(OUT_DIR, rel), "utf8");
  routes.set(route, rel);
  if (!inboundLinks.has(route)) inboundLinks.set(route, new Set());
}

for (const [route, rel] of routes.entries()) {
  if (ERROR_ROUTES.has(route)) {
    const errorHtml = readFileSync(join(OUT_DIR, rel), "utf8");
    const errorRobots = extractMeta(errorHtml, "name", "robots") ?? "";
    if (!/\bnoindex\b/i.test(errorRobots)) {
      errors.push(`${route}: error page missing noindex (robots="${errorRobots}")`);
    }
    continue;
  }
  const html = readFileSync(join(OUT_DIR, rel), "utf8");
  const isNoindexExpected = EXPECT_NOINDEX_PATHS.has(route);

  const title = extractTitle(html);
  const description = extractMeta(html, "name", "description");
  const robots = extractMeta(html, "name", "robots") ?? "";
  const canonical = extractCanonical(html);
  const ogTitle = extractMeta(html, "property", "og:title");
  const ogDescription = extractMeta(html, "property", "og:description");
  const ogImage = extractMeta(html, "property", "og:image");
  const twitterCard = extractMeta(html, "name", "twitter:card");
  const h1s = extractH1s(html);
  const jsonLdBlocks = extractJsonLd(html);
  const imgs = extractContentImgs(html);
  const links = extractInternalLinks(html);

  // HTML lang
  if (!/<html\b[^>]*\blang="en(?:-IN)?"/i.test(html)) {
    errors.push(`${route}: missing or unexpected <html lang> attribute`);
  }

  // Title
  if (!title) {
    errors.push(`${route}: missing <title>`);
  } else {
    if (!isNoindexExpected) {
      if (titles.has(title)) {
        errors.push(`${route}: duplicate <title> "${title}" (also on ${titles.get(title)})`);
      } else {
        titles.set(title, route);
      }
      if (title.includes("LovyBee") && (title.match(/LovyBee/g) ?? []).length > 1) {
        errors.push(`${route}: duplicate brand suffix in <title> "${title}"`);
      }
      if (title.length > 70) {
        warnings.push(`${route}: <title> length ${title.length} > 70 chars ("${title}")`);
      }
    }
  }

  // Description
  if (!description) {
    errors.push(`${route}: missing <meta name="description">`);
  } else if (!isNoindexExpected) {
    if (descriptions.has(description)) {
      errors.push(`${route}: duplicate meta description (also on ${descriptions.get(description)})`);
    } else {
      descriptions.set(description, route);
    }
    if (description.length < 55) {
      warnings.push(`${route}: meta description short (${description.length} chars)`);
    } else if (description.length > 165) {
      warnings.push(`${route}: meta description long (${description.length} chars)`);
    }
  }

  // Robots check
  const hasNoindex = /\bnoindex\b/i.test(robots);
  if (isNoindexExpected && !hasNoindex) {
    errors.push(`${route}: utility route missing noindex (robots="${robots}")`);
  }
  if (!isNoindexExpected && !SKIP_SITEMAP_CHECK_ALLOW_NOINDEX && hasNoindex) {
    errors.push(`${route}: indexable route unexpectedly marked noindex (robots="${robots}")`);
  }

  // Canonical check (indexable pages)
  if (!isNoindexExpected) {
    const expectedCanonical = `${SITE_URL}${route}`;
    if (!canonical) {
      errors.push(`${route}: missing <link rel="canonical">`);
    } else if (canonical !== expectedCanonical) {
      errors.push(`${route}: canonical "${canonical}" !== expected "${expectedCanonical}"`);
    }
    if (extractMeta(html,"property","og:url") !== expectedCanonical) errors.push(route+": wrong social URL");
    if (ogImage?.startsWith(SITE_URL+"/") && !existsSync(join("public",new URL(ogImage).pathname.slice(1)))) errors.push(route+": missing share image");
    if (!ogTitle) errors.push(`${route}: missing og:title`);
    if (!ogDescription) errors.push(`${route}: missing og:description`);
    if (!ogImage) errors.push(`${route}: missing og:image`);
    if (!twitterCard) errors.push(`${route}: missing twitter:card`);
  }

  // Single H1 (skip /product/ which is a noindex client-only Suspense staging shell)
  if (route !== "/product/") {
    if (h1s.length === 0) {
      errors.push(`${route}: missing <h1>`);
    } else if (h1s.length > 1) {
      errors.push(`${route}: found ${h1s.length} <h1> tags (expected 1)`);
    } else if (!h1s[0]) {
      errors.push(`${route}: empty <h1>`);
    }
  }

  // JSON-LD validation
  const definedIds = new Set();
  const referencedIds = new Set();
  for (const raw of jsonLdBlocks) {
    jsonLdBlocksTotal += 1;
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      errors.push(`${route}: invalid JSON-LD (${err.message})`);
      continue;
    }
    if (!parsed["@context"] || !String(parsed["@context"]).includes("schema.org")) {
      errors.push(`${route}: JSON-LD missing schema.org @context`);
    }
    const visitNode = (node) => {
      if (!node || typeof node !== "object") return;
      if (Array.isArray(node)) {
        node.forEach(visitNode);
        return;
      }
      if (node["@id"] && Object.keys(node).length > 1) {
        definedIds.add(node["@id"]);
      } else if (node["@id"] && Object.keys(node).length === 1) {
        referencedIds.add(node["@id"]);
      }
      for (const value of Object.values(node)) visitNode(value);
    };
    visitNode(parsed);
    if (parsed["@graph"]?.some(n=>n["@type"]==="Organization" && n.name!=="LovyBee")) errors.push(route+": wrong organization");
    if (process.env.NEXT_PUBLIC_WOO_CATALOG_MODE!=="production-handoff" && /"@type":"Offer"/.test(raw)) errors.push(route+": unverified offer");
  }
  for (const id of ["organization","website","logo"]) {
    if (!definedIds.has(SITE_URL+"/#"+id)) errors.push(route+": missing "+id);
  }
  if (route.startsWith("/products/") && !definedIds.has(SITE_URL+route+"#product")) errors.push(route+": missing product entity");
  if (SKIP_SITEMAP_CHECK_ALLOW_NOINDEX && !hasNoindex) errors.push(route+": missing prelaunch noindex");
  schemaIdsDefined += definedIds.size;

  // Allow cross-reference to root entities (#organization, #website, #logo) defined in layout
  const rootAllowed = new Set([
    `${SITE_URL}/#organization`,
    `${SITE_URL}/#website`,
    `${SITE_URL}/#logo`,
  ]);
  for (const ref of referencedIds) {
    if (!definedIds.has(ref) && !rootAllowed.has(ref)) {
      warnings.push(`${route}: JSON-LD @id reference "${ref}" not defined on page`);
    }
  }

  // Images alt presence and duplicate gallery alts on product pages
  const nonEmptyAlts = new Map();
  for (const img of imgs) {
    if (img.alt === null) {
      errors.push(`${route}: <img> missing alt attribute (${img.src ?? "unknown"})`);
    } else if (img.alt !== "" && route.startsWith("/products/")) {
      nonEmptyAlts.set(img.alt, (nonEmptyAlts.get(img.alt) ?? 0) + 1);
    }
  }
  for (const [alt, count] of nonEmptyAlts.entries()) {
    if (count > 1) {
      warnings.push(`${route}: duplicate non-empty image alt (${count}x) "${alt}"`);
    }
  }

  // Record internal link graph and check existence
  for (const target of links) {
    const normalized = target.endsWith("/") || target.includes(".") ? target : `${target}/`;
    if (inboundLinks.has(normalized)) {
      inboundLinks.get(normalized).add(route);
    } else if (!existsSync(join("public", normalized.slice(1)))) {
      errors.push(`${route}: broken internal link "${target}"`);
    }
  }
}

// Orphan check for indexable pages (except homepage and error routes)
for (const route of routes.keys()) {
  if (route === "/" || ERROR_ROUTES.has(route) || EXPECT_NOINDEX_PATHS.has(route)) continue;
  const callers = [...(inboundLinks.get(route) ?? [])].filter((from) => from !== route);
  if (callers.length === 0) {
    warnings.push(`${route}: orphan page (0 inbound internal static links)`);
  }
}

// robots.txt, sitemap.xml, llms.txt, llms-full.txt checks
const robotsPath = join(OUT_DIR, "robots.txt");
if (!existsSync(robotsPath)) {
  errors.push("robots.txt is missing");
} else {
  const robotsTxt = readFileSync(robotsPath, "utf8");
  if (SKIP_SITEMAP_CHECK_ALLOW_NOINDEX && /Sitemap:/i.test(robotsTxt)) errors.push("Closed build advertises sitemap");
  if (!SKIP_SITEMAP_CHECK_ALLOW_NOINDEX && !robotsTxt.includes(`Sitemap: ${SITE_URL}/sitemap.xml`)) {
    errors.push(`robots.txt does not reference Sitemap: ${SITE_URL}/sitemap.xml`);
  }
}

const sitemapPath = join(OUT_DIR, "sitemap.xml");
let sitemapCount = 0;
if (!existsSync(sitemapPath)) {
  errors.push("sitemap.xml is missing");
} else {
  const sitemapEntries = parseSitemap(readFileSync(sitemapPath, "utf8"));
  sitemapCount = sitemapEntries.length;
  const expected = SKIP_SITEMAP_CHECK_ALLOW_NOINDEX ? [] : [...routes.keys()].filter(p => !ERROR_ROUTES.has(p) && !EXPECT_NOINDEX_PATHS.has(p));
  if (sitemapCount !== expected.length || expected.some(p => !sitemapEntries.some(e => e.loc === SITE_URL + p)))
    errors.push("Sitemap differs from approved canonical responses");
  const seen = new Set();
  for (const entry of sitemapEntries) {
    if (seen.has(entry.loc)) errors.push(`sitemap.xml duplicate URL: ${entry.loc}`);
    seen.add(entry.loc);
    const rel = entry.loc.startsWith(SITE_URL) ? entry.loc.slice(SITE_URL.length) : entry.loc;
    if (EXPECT_NOINDEX_PATHS.has(rel)) {
      errors.push(`sitemap.xml includes noindex utility route: ${entry.loc}`);
    }
    if (!routes.has(rel)) {
      errors.push(`sitemap.xml URL has no exported HTML page: ${entry.loc}`);
    }
  }
}

for (const llmsFile of ["llms.txt", "llms-full.txt"]) {
  const p = join(OUT_DIR, llmsFile);
  if (!existsSync(p)) {
    errors.push(`${llmsFile} is missing`);
  } else {
    const content = readFileSync(p, "utf8");
    if (!content.startsWith("# ")) {
      errors.push(`${llmsFile} does not start with a Markdown H1`);
    }
  }
}

console.log(
  `SEO ${modeArg}: checked ${htmlFiles.length} HTML files, ${sitemapCount} sitemap URLs, ${jsonLdBlocksTotal} JSON-LD blocks (${schemaIdsDefined} @id definitions).`,
);
if (warnings.length) {
  console.log(`Warnings (${warnings.length}):`);
  for (const w of warnings) console.log(`  WARN  ${w}`);
}
if (errors.length) {
  console.error(`Errors (${errors.length}):`);
  for (const e of errors) console.error(`  ERROR ${e}`);
  process.exit(1);
}
console.log("SEO checks passed with 0 errors.");
