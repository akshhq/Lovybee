"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { categoryConfigs, collectionLabels } from "@/config/categories";
import { getActiveSubcategories } from "@/lib/catalog";
import { useCatalog, CatalogueStatus } from "./LiveCatalog";
import { mainPhoto } from "@/lib/productMedia";
import type { PrimaryCategorySlug } from "@/types/catalog";
import { ProductCard } from "./ProductCard";
import styles from "./Collection.module.css";

type Props = { categorySlug: PrimaryCategorySlug };

function ListingContent({ categorySlug, selected }: Props & { selected?: string | null }) {
  const {products:all}=useCatalog();
  const products = all.filter((product) => product.category === categorySlug);
  const filters = [
    { slug: "all", label: "All", count: products.length },
    ...getActiveSubcategories(categorySlug,all).map(({ slug }) => ({
      slug,
      label: collectionLabels[slug],
      count: products.filter((product) => product.subcategory === slug).length,
    })),
  ];
  const current = filters.find(({ slug }) => slug === selected) ?? filters[0];
  const results = products
    .filter((product) => current.slug === "all" || product.subcategory === current.slug)
    .sort((a, b) => Number(Boolean(mainPhoto(b))) - Number(Boolean(mainPhoto(a))));

  function select(slug: string) {
    if (slug === current.slug) return;
    const url = new URL(window.location.href);
    if (slug === "all") url.searchParams.delete("subcategory");
    else url.searchParams.set("subcategory", slug);
    window.history.pushState(null, "", url);
  }

  return (
    <div className={styles.catalogue}>
      <div className={styles.filters} role="group" aria-label="Product type">
        {filters.map(({ slug, label, count }) => (
          <button
            type="button"
            key={slug}
            aria-pressed={current.slug === slug}
            aria-controls="collection-results"
            onClick={() => select(slug)}
          >
            {label} <span aria-hidden="true">{count}</span>
          </button>
        ))}
      </div>
      <div id="collection-results">
        <p role="status" className={styles.count}>
          {current.label} · {results.length} {results.length === 1 ? "product" : "products"}
        </p>
        <h2 className="sr-only">Products</h2>
        <div className={styles.grid}>
          {results.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </div>
    </div>
  );
}

function FilteredListing(props: Props) {
  const params = useSearchParams();
  return <ListingContent {...props} selected={params.get("subcategory")} />;
}

export function CollectionListing({ categorySlug }: Props) {
  const category = categoryConfigs[categorySlug];
  return (
    <section className={styles.listing} data-theme={category.theme}>
      <h1>{category.name}</h1><CatalogueStatus/>
      {/* Export the complete list so the filters and links are present before hydration. */}
      <Suspense fallback={<ListingContent categorySlug={categorySlug} />}>
        <FilteredListing categorySlug={categorySlug} />
      </Suspense>
    </section>
  );
}
