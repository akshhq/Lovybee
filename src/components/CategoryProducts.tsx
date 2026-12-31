"use client";
import type { SubcategorySlug } from "@/types/catalog";
import { CatalogueStatus, useCatalog } from "./LiveCatalog";
import { ProductGrid } from "./ProductGrid";

export function CategoryProducts({ slug }: { slug: SubcategorySlug }) {
  const { products } = useCatalog();
  const items = products.filter(p => p.subcategory === slug);
  return <>
    <CatalogueStatus />
    {items.length ? <ProductGrid products={items} columns={items.length <= 2 ? "2" : items.length === 3 ? "3" : "4"} /> : <p>There are currently no products in this category.</p>}
  </>;
}
