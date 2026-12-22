import { existsSync, readFileSync, readdirSync, unlinkSync } from "node:fs";
import { join } from "node:path";

// The static export copies public verbatim, including files no page links to.
const geometry = /\.(?:glb|gltf|obj|mtl|fbx|usd[acz]?|3ds|ply|dae|f3d|cad|dwg|dxf|scad|3dm|3mf|stl|blend\d*|ste?p|sldprt|sldasm|iges|igs)$/i;

function check(root) {
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const path = join(root, entry.name);
    if (entry.isSymbolicLink() || geometry.test(entry.name)) {
      throw new Error(`Remove private geometry or symbolic link from static assets: ${path}`);
    }
    if (entry.isDirectory()) check(path);
  }
}

const root = process.argv[2];
check(root);
// Exclude only the generated copy of the legacy host's configuration.
if (root === "out" && existsSync("out/.htaccess")) {
  const source = readFileSync("public/.htaccess");
  if (!source.equals(readFileSync("out/.htaccess")) || !source.toString().includes("Hostinger")) {
    throw Error("Review unexpected hosting configuration");
  }
  unlinkSync("out/.htaccess");
}
