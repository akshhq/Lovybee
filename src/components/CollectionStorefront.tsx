"use client";
import { Suspense } from "react";
import { categoryConfigs, collectionHref, collectionLabels } from "@/config/categories";
import { productHref } from "@/lib/catalog";
import { CatalogExplorer } from "./CatalogExplorer";
import { mainPhoto } from "@/lib/productMedia";
import type { PrimaryCategorySlug } from "@/types/catalog";
import { CollectionGallery } from "./CollectionGallery";
import { ProductShelf } from "./ProductShelf";
import home from "@/app/home.module.css";
import styles from "./Collection.module.css";

export function CollectionStorefront({ categorySlug }: { categorySlug: PrimaryCategorySlug }) {
  const category = categoryConfigs[categorySlug];
  return (
    <>
      <section className={styles.opening} data-theme={category.theme}>
        <h1>{category.name}</h1>
        <p className={styles.introCopy}>{category.shortDescription}</p>
        <Suspense fallback={<p role="status">Loading collection…</p>}>
          <CatalogExplorer lockedCategory={categorySlug} renderGallery={(products,params,defaultOrder)=>{
            const items=products.map(p=>{
              const photo=mainPhoto(p);
              return {
                name:p.name, href:productHref(p), type:collectionLabels[p.subcategory],
                description:p.shortDescription,
                photo:photo && {...photo,preview:p.thumbnail??photo.src},
                swatches:p.variants?.flatMap(variant=>variant.swatchHex??[]),
              };
            });
            if(defaultOrder){
              const cover=items.findIndex(item=>item.photo?.src===category.coverImage);
              if(cover>0)items.unshift(...items.splice(cover,1));
            }
            const href=collectionHref(categorySlug)+(params?"?"+params:"");
            return <CollectionGallery key={params} items={items} collectionHref={href}/>;
          }}/>
        </Suspense>
      </section>
      <div className={home.content}><ProductShelf collection={categorySlug}/></div>
    </>
  );
}
