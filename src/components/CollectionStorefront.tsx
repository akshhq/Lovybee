import { existsSync } from "node:fs";
import Link from "next/link";
import { categoryConfigs, collectionHref, collectionLabels } from "@/config/categories";
import { getVisibleProducts } from "@/lib/catalog";
import { mainPhoto } from "@/lib/productMedia";
import type { PrimaryCategorySlug } from "@/types/catalog";
import { CollectionGallery } from "./CollectionGallery";
import styles from "./Collection.module.css";

// Reuse the homepage thumbnails when available. Check only at static export.
function previewFor(id: string, src: string) {
  const preview = `/images/collection/${src.split("/").pop()}`;
  const shortcut = `/images/home/${id}.webp`;
  if (existsSync(`public${preview}`)) return preview;
  return existsSync(`public${shortcut}`) ? shortcut : src;
}

export function CollectionStorefront({ categorySlug }: { categorySlug: PrimaryCategorySlug }) {
  const category = categoryConfigs[categorySlug];
  const items = getVisibleProducts()
    .filter((p) => p.category === categorySlug)
    .map((p) => {
      const photo = mainPhoto(p);
      return {
        name: p.name,
        href: `/products/${p.slug}/`,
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
      <h1>{category.name}</h1>
      {sequence.length ? (
        <CollectionGallery items={sequence} collectionHref={href} />
      ) : (
        <Link href="/shop/">Browse all products</Link>
      )}
    </section>
  );
}
