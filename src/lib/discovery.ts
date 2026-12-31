import type { MetadataRoute } from "next";
import { categoryHref, collectionHref, orderedCategories } from "../config/categories";
import { getActiveSubcategories, getVisibleProducts } from "./catalog";
import { isProductPhoto } from "./productMedia";
import { absoluteAssetUrl, buildCanonicalUrl } from "./seo";

// Recompute from the approved discovery snapshot on every release. No guessed dates.
export function discoveryMap(approved: boolean, products = getVisibleProducts()): MetadataRoute.Sitemap {
  if (!approved) return [];
  const visible = products.filter(p => p.visible);
  const paths = ["/", "/shop/", "/about/", "/contact/",
    ...orderedCategories.filter(c => visible.some(p => p.category === c.slug))
      .flatMap(c => [c.href, collectionHref(c.slug)]),
    ...getActiveSubcategories("all", visible).map(c => categoryHref(c.slug)),
  ];
  return [
    ...paths.map(path => ({ url: buildCanonicalUrl(path) })),
    ...visible.map(product => ({
      url: buildCanonicalUrl(`/products/${product.slug}/`),
      images: [...new Set(product.images.filter(isProductPhoto).map(i => absoluteAssetUrl(i.src).replaceAll("&", "&amp;")))],
    })),
  ];
}
