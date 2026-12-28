import { readdirSync, unlinkSync, existsSync } from "node:fs";
import { join, relative, sep } from "node:path";

// Next copies all public assets. Exclude only superseded image sets from generated output.
// check-public-assets runs first and rejects symlinks. Keep original sources in place.
for (const folder of ["products", "collection", "home"]) {
  const root = join("out", "images", folder);
  if (!existsSync(root)) continue;
  for (const file of readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (folder === "home" && /^(bronze|(spiral|racing|pearl)(-mobile|-tablet)?)\.webp$/.test(file.name)) continue;
    if (folder === "products" && relative(root, join(file.parentPath, file.name)).split(sep).join("/") ===
        "beauty-lifestyle/acne-patches/acne-patches-invisible-box.webp") continue;
    if (file.isFile() && file.name.endsWith(".webp")) unlinkSync(join(file.parentPath, file.name));
  }
}
