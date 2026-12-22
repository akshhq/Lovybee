import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Product } from "../types/catalog";

// Opt in per approved product after offline rendering. Only numbered WebP
// stills belong in public/images/turntables/<id>/, starting with 001.webp.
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
): string[] {
  const count = counts[product.id];
  if (product.category !== "3d-creations" || !/^lb-3d-\d+$/.test(product.id)
    || !count || !Number.isInteger(count) || count < 2) return [];

  const frames = Array.from({ length: count }, (_, index) =>
    `/images/turntables/${product.id}/${String(index + 1).padStart(3, "0")}.webp`
  );
  return frames.every(available) ? frames : [];
}
