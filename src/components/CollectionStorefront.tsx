"use client";
import Link from "next/link";
import { categoryConfigs, collectionHref, collectionLabels } from "@/config/categories";
import { productHref } from "@/lib/catalog";
import { useCatalog, CatalogueStatus } from "./LiveCatalog";
import { mainPhoto } from "@/lib/productMedia";
import type { PrimaryCategorySlug } from "@/types/catalog";
import { CollectionGallery } from "./CollectionGallery";
import styles from "./Collection.module.css";

const previews=new Set(["acne-patches-invisible-box.webp", "butterfly-mini-storage-keychain-lavender.webp", "mountain-peak-lamp-02.webp", "ps5-dual-controller-stand-controllers-studio.webp", "skull-controller-stand.webp", "spiral-swirl-lamp-01.webp"]);
const shortcuts=new Set(["bloom-mobile", "bloom", "bronze", "lb-3d-001", "lb-3d-005", "lb-3d-007", "lilac", "motorsport-mobile", "motorsport", "peaks-mobile", "peaks"]);
function previewFor(id:string,src:string){const name=src.split("/").pop()??"";return src.startsWith("https:")?src:previews.has(name)?"/images/collection/"+name:shortcuts.has(id)?"/images/home/"+id+".webp":src;}
export function CollectionStorefront({ categorySlug }: { categorySlug: PrimaryCategorySlug }) {
  const category = categoryConfigs[categorySlug];
  const {products}=useCatalog();
  const items = products
    .filter((p) => p.category === categorySlug)
    .map((p) => {
      const photo = mainPhoto(p);
      return {
        name: p.name,
        href: productHref(p),
        type: collectionLabels[p.subcategory],
        description: p.shortDescription,
        photo: photo && { ...photo, preview: previewFor(p.id, photo.src) },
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
      <h1>{category.name}</h1><CatalogueStatus/>
      {sequence.length ? (
        <CollectionGallery items={sequence} collectionHref={href} />
      ) : (
        <Link href="/shop/">Browse all products</Link>
      )}
    </section>
  );
}
