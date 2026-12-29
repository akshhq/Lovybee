import type { MetadataRoute } from "next";
import { collectionHref, orderedCategories } from "@/config/categories";
import { siteConfig } from "@/config/site";
import { getVisibleProducts } from "@/lib/catalog";

import { isProductPhoto } from "@/lib/productMedia";
import { absoluteAssetUrl } from "@/lib/seo";

export const dynamic = "force-static";

function getLatestDate(dates: (string | undefined)[]): string | undefined {
  const valid = dates.filter((d): d is string => Boolean(d && /^\d{4}-\d{2}-\d{2}/.test(d))).sort();
  return valid.at(-1);
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteConfig.siteUrl;
  const products = getVisibleProducts();
  const latestUpdate = getLatestDate(products.map((p) => p.lastUpdated));

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: latestUpdate, changeFrequency: "weekly", priority: 1.0 },
    { url: `${baseUrl}/shop/`, lastModified: latestUpdate, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/about/`, lastModified: latestUpdate, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/contact/`, lastModified: latestUpdate, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/privacy-policy/`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/shipping-returns/`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/terms/`, changeFrequency: "yearly", priority: 0.3 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = orderedCategories.flatMap((cat) => {
    const catLatest = getLatestDate(
      products.filter((p) => p.category === cat.slug).map((p) => p.lastUpdated),
    );
    return [
      {
        url: `${baseUrl}${cat.href}`,
        lastModified: catLatest,
        changeFrequency: "weekly" as const,
        priority: 0.85,
      },
      {
        url: `${baseUrl}${collectionHref(cat.slug)}`,
        lastModified: catLatest,
        changeFrequency: "weekly" as const,
        priority: 0.85,
      },
    ];
  });

  const productRoutes: MetadataRoute.Sitemap = products.map((product) => {
    const photos = product.images.filter(isProductPhoto);
    const images = (photos.length > 0 ? photos : product.images).map((img) =>
      absoluteAssetUrl(img.src),
    );
    return {
      url: `${baseUrl}/products/${product.slug}/`,
      lastModified: product.lastUpdated || undefined,
      changeFrequency: "weekly",
      priority: 0.8,
      ...(images.length > 0 ? { images } : {}),
    };
  });

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
