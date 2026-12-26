import type { Metadata } from "next";
import { categoryConfigs } from "../config/categories";
import { siteConfig } from "../config/site";
import type { Product } from "../types/catalog";
import { isProductPhoto } from "./productMedia";

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
}

export function buildCanonicalUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${siteConfig.siteUrl}${normalized}`;
}

export function buildPageMetadata({
  title,
  description,
  path,
  image = siteConfig.brand.logo.src,
  imageAlt,
}: PageMetadataOptions): Metadata {
  const canonical = buildCanonicalUrl(path);
  const absoluteImage = image.startsWith("http") ? image : `${siteConfig.siteUrl}${image}`;

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: siteConfig.brand.name,
      type: "website",
      images: [
        {
          url: absoluteImage,
          alt: imageAlt ?? siteConfig.brand.logo.alt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [absoluteImage],
    },
  };
}

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.brand.name,
    url: siteConfig.siteUrl,
    logo: `${siteConfig.siteUrl}${siteConfig.brand.logo.src}`,
    sameAs: [siteConfig.social.instagramUrl],
    description: siteConfig.brand.shortDescription,
  };
}

export function buildProductJsonLd(product: Product) {
  const categoryName = categoryConfigs[product.category].name;
  const offers = [
    product.amazonUrl
      ? {
          "@type": "Offer",
          url: product.amazonUrl,
          seller: { "@type": "Organization", name: "Amazon" },
        }
      : null,
    product.flipkartUrl
      ? {
          "@type": "Offer",
          url: product.flipkartUrl,
          seller: { "@type": "Organization", name: "Flipkart" },
        }
      : null,
  ].filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.detailedDescription,
    category: categoryName,
    ...(product.sku ? {sku:product.sku} : {}),

    image: product.images.filter(isProductPhoto).map((img) => `${siteConfig.siteUrl}${img.src}`),
    url: buildCanonicalUrl(`/products/${product.slug}/`),
    ...(offers.length > 0 ? { offers } : {}),
  };
}
