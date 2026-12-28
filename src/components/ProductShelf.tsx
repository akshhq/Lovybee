"use client";
import Link from "next/link";
import { collectionHref } from "@/config/categories";
import { isProductPhoto } from "@/lib/productMedia";
import { selectHighlights } from "@/lib/shelves";
import type { PrimaryCategorySlug } from "@/types/catalog";
import { ArrowRight } from "./BrandIcons";
import { useCatalog } from "./LiveCatalog";
import { ProductCard } from "./ProductCard";
import styles from "@/app/home.module.css";

export function ProductShelf({ collection }: { collection?: PrimaryCategorySlug }) {
  const { products, shelves } = useCatalog();
  const { ranked, items } = selectHighlights(
    products.filter(p => isProductPhoto(p.featuredImage)), shelves, collection
  );
  if (!items.length) return null;
  const title = collection ? collection + "-picks" : "featured";
  const href = collection ? collectionHref(collection) : "/shop/";
  return (
    <section aria-labelledby={title}>
      <div className={styles.sectionHead}>
        <h2 id={title}>{ranked ? "Best Sellers" : "Curated Picks"}</h2>
        <Link href={href + (ranked ? "?sort=best" : "")}>
          {collection ? "Browse collection" : "All Pieces"} <ArrowRight />
        </Link>
      </div>
      <div className={styles.picks}>
        {items.map(product => <ProductCard key={product.id} product={product} />)}
      </div>
    </section>
  );
}
