"use client";

import type { PrimaryCategorySlug } from "@/types/catalog";
import { useCatalog } from "./LiveCatalog";

export function CatalogueCount({category}: {category?: PrimaryCategorySlug}) {
  const {products,enabled,status}=useCatalog();
  if (enabled && status!=="ready") return category ? "Collection" : null;
  if (category) {
    const count=products.filter(p=>p.category===category).length;
    return count === 1 ? "1 piece" : count+" pieces";
  }
  return <span className="layered">{products.length}</span>;
}
