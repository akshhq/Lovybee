import type { MetadataRoute } from "next";
import { collectionHref, orderedCategories } from "@/config/categories";
import { siteConfig } from "@/config/site";
import { getVisibleProducts } from "@/lib/catalog";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteConfig.siteUrl;
  const now = new Date().toISOString();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${baseUrl}/shop/`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/about/`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/contact/`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/privacy-policy/`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/terms/`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = orderedCategories
    .flatMap((cat) => [cat.href, collectionHref(cat.slug)])
    .map((href) => ({
      url: `${baseUrl}${href}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    }));

  const productRoutes: MetadataRoute.Sitemap = getVisibleProducts().map((product) => ({
    url: `${baseUrl}/products/${product.slug}/`,
    lastModified: product.lastUpdated || now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
