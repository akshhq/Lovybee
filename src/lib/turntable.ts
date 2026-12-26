import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Product } from "../types/catalog";

// Opt in per approved product after offline rendering. Only numbered WebP
// stills belong in public/images/turntables/<id>/, starting with 001.webp.
// Keys are exact "product-id" or "product-id/variation-id" pairs.
// Woo products use woo-<numeric parent id>/<numeric variation id>.
const approvedCounts: Readonly<Partial<Record<string, number>>> = {};

function hasWebP(url: string) {
  try {
    const file = readFileSync(join(process.cwd(), "public", url));
    return file.toString("ascii", 0, 4) === "RIFF"
      && file.readUInt32LE(4) + 8 === file.length
      && file.toString("ascii", 8, 15) === "WEBPVP8";
  } catch {
    return false;
  }
}

export function getTurntableFrames(
  product: Pick<Product, "id" | "category">,
  counts = approvedCounts,
  available = hasWebP,
  variant?: string,
): string[] {
  if(variant!==undefined && !/^[a-z0-9][a-z0-9-]*$/.test(variant))return [];
  const key=variant ? product.id+"/"+variant : product.id;
  const count = counts[key];
  if (product.category !== "lifestyle" || !/^[a-z0-9][a-z0-9-]*$/.test(product.id)
    || !count || !Number.isInteger(count) || count < 24 || count > 36) return [];

  const frames = Array.from({ length: count }, (_, index) =>
    `/images/turntables/${key}/${String(index + 1).padStart(3, "0")}.webp`
  );
  return frames.every(available) ? frames : [];
}

export function getFrameRegistry() {
  const registry:Record<string,string[]>={};
  for (const key of Object.keys(approvedCounts)) {
    const [id,variant,extra]=key.split("/");
    if(extra!==undefined)continue;
    const frames=getTurntableFrames({id,category:"lifestyle"},approvedCounts,hasWebP,variant);
    if(frames.length)registry[key]=frames;
  }
  return registry;
}
