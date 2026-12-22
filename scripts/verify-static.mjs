// Run on the final unconfigured local export. Never echo matching content.
import { existsSync, lstatSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const names = new Set();
const failures = new Set();
const media = /^(?:images\/[\w/-]+\.webp|(?:favicon|apple-touch-icon)\.png)$/;
const next = /^_next\/static\/[\w./-]+\.(?:css|js|woff2?)$/;
const page = /^(?:[\w$.-]+\/)*(?:index\.html|index\.txt|__PAGE__\.txt|__next\.[\w$.-]+\.txt)$/;
const patterns = {
  geometry: /\.(?:glb|gltf|obj|mtl|fbx|usd[acz]?|3ds|ply|dae|f3d|cad|dwg|dxf|scad|3dm|3mf|stl|blend\d*|ste?p|sldprt|sldasm|iges|igs)\b/i,
  credential: /-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:shp(?:at|ca|pa|ss)|rzp_(?:live|test))_[a-z\d]{8,}|AKIA[A-Z0-9]{16}|gh[pousr]_[a-zA-Z0-9]{20,}|(?:admin[_-]?token|api[_-]?secret|webhook[_-]?secret|client[_-]?secret|smtp[_-]?password|shiprocket[_-]?token)["'\\\s]*[:=]|Bearer [a-z0-9_.-]{16,}/i,
  customer: /[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}|(?:shippingAddress|billingAddress|customerEmail|customerPhone|orderStatusUrl)["'\\\s]*:/i,
  private: /(?:https?:\/\/(?:localhost|127\.0\.0\.1|10\.\d+\.|192\.168\.|admin\.shopify\.com|api\.razorpay\.com|apiv2\.shiprocket\.in)|[a-z]:\\+Clg\\+|file:\/\/\/(?!\$\{encodeURIComponent\()|\/\.env\b|\.git\/|sourceMappingURL=|gid:\/\/shopify\/Cart\/)/i,
  fixture: /checkout\.invalid|isolated-fixture|fixture-spiral|turntable-test|test-only\/|gid:\/\/shopify\/ProductVariant\/\d+|[a-z0-9-]+\.myshopify\.com/i,
};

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
    && !["robots.txt", "sitemap.xml", "404.html"].includes(path)) failures.add("unexpected file");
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
for (const path of ["index.html", "_next/static", "images/products", "products/spiral-swirl-3d-printed-lamp/index.html", "sitemap.xml"]) {
  if (!existsSync(join("out", path))) failures.add("missing required output");
}
if (failures.size) throw Error("Review export for " + [...failures].join(", "));
console.log("Checked %d static files. No flagged paths or content patterns.", names.size);
