import { live } from "@/lib/live-catalog";
import type { MetadataRoute } from "next";
import { collectionHref, orderedCategories } from "@/config/categories";
import { siteConfig } from "@/config/site";
import { getVisibleProducts } from "@/lib/catalog";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteConfig.siteUrl;

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: "weekly", priority: 1.0 },
    { url: `${baseUrl}/shop/`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/about/`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/contact/`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/privacy-policy/`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/terms/`, changeFrequency: "yearly", priority: 0.3 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = orderedCategories
    .flatMap((cat) => [cat.href, collectionHref(cat.slug)])
    .map((href) => ({
      url: `${baseUrl}${href}`,
      changeFrequency: "weekly",
      priority: 0.85,
    }));

  const productRoutes: MetadataRoute.Sitemap = (live ? [] : getVisibleProducts()).map((product) => ({
    url: `${baseUrl}/products/${product.slug}/`,
    lastModified: product.lastUpdated || undefined,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
