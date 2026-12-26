"use client";
import Link from "next/link";
import { categoryConfigs, collectionHref, collectionLabels } from "@/config/categories";
import { productHref } from "@/lib/catalog";
import { useCatalog, CatalogueStatus } from "./LiveCatalog";
import { mainPhoto } from "@/lib/productMedia";
import type { PrimaryCategorySlug } from "@/types/catalog";
import { CollectionGallery } from "./CollectionGallery";
import styles from "./Collection.module.css";

export function CollectionStorefront({ categorySlug }: { categorySlug: PrimaryCategorySlug }) {
  const category = categoryConfigs[categorySlug];
  const {products,status}=useCatalog();
  const items = products
    .filter((p) => p.category === categorySlug)
    .map((p) => {
      const photo = mainPhoto(p);
      return {
        name: p.name,
        href: productHref(p),
        type: collectionLabels[p.subcategory],
        description: p.shortDescription,
        photo: photo && { ...photo, preview: p.thumbnail ?? photo.src },
        swatches: p.variants?.flatMap((variant) => variant.swatchHex ?? []),
      };
    });

  // Start with the collection cover, with photographed items on either side.
  const cover = items.findIndex((item) => item.photo?.src === category.coverImage);
  if (cover > 0) items.unshift(...items.splice(cover, 1));
  const photographed = items.filter((item) => item.photo);
  const sequence = [
    ...photographed.slice(0, 3),
    ...items.filter((item) => !item.photo),
    ...photographed.slice(3),
  ];
  const href = collectionHref(categorySlug);

  return (
    <section className={styles.opening} data-theme={category.theme}>
      <h1>{category.name}</h1>
      <p className={styles.introCopy}>{category.shortDescription}</p>
      <CatalogueStatus/>
      {sequence.length ? (
        <CollectionGallery items={sequence} collectionHref={href} />
      ) : status==="loading"||status==="error" ? null : (
        <Link className="underline" href="/shop/">No pieces here yet. Browse all products</Link>
      )}
    </section>
  );
}
