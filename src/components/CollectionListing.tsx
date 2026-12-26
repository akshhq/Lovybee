import { Suspense } from "react";
import { categoryConfigs } from "@/config/categories";
import type { PrimaryCategorySlug } from "@/types/catalog";
import { CatalogExplorer } from "./CatalogExplorer";
import styles from "./Collection.module.css";

export function CollectionListing({categorySlug}:{categorySlug:PrimaryCategorySlug}){
  const category=categoryConfigs[categorySlug];
  return <section className={styles.listing} data-theme={category.theme}>
    <h1>{category.name}</h1>
    <Suspense fallback={<p role="status" className="text-center py-12">Loading collection…</p>}>
      <CatalogExplorer lockedCategory={categorySlug}/>
    </Suspense>
  </section>;
}
