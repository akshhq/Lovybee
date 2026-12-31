import type { CatalogSnapshot } from "./live-catalog";
import type { Metadata } from "next";
import { categoryConfigs, categoryHref } from "../config/categories";
import { siteConfig } from "../config/site";
import type { Product, ProductImage } from "../types/catalog";
import { getSubcategoryName } from "./catalog";
import { isProductPhoto } from "./productMedia";

export const ORG_ID = `${siteConfig.siteUrl}/#organization`;
export const WEBSITE_ID = `${siteConfig.siteUrl}/#website`;

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
  absoluteTitle?: boolean;
  index?: boolean;
  follow?: boolean;
  ogType?: "website" | "article";
}

export interface BreadcrumbNode {
  name: string;
  path?: string;
}

export function buildCanonicalUrl(path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${siteConfig.siteUrl}${normalized}`;
}

export function absoluteAssetUrl(src: string): string {
  if (src.startsWith("http://") || src.startsWith("https://")) {
    return src;
  }
  const normalized = src.startsWith("/") ? src : `/${src}`;
  return `${siteConfig.siteUrl}${normalized}`;
}

export function pageId(path: string): string {
  return `${buildCanonicalUrl(path)}#webpage`;
}

export function breadcrumbId(path: string): string {
  return `${buildCanonicalUrl(path)}#breadcrumb`;
}

export function productId(slug: string): string {
  return `${buildCanonicalUrl(`/products/${slug}/`)}#product`;
}

/**
 * Produce contextual, non-repetitive alt text for gallery images whose source
 * records share generic labels (e.g. multiple "product information image" entries).
 */
export function buildContextualImageAlt(
  image: ProductImage,
  index: number,
  total: number,
  allImages: ProductImage[],
): string {
  const baseAlt = image.alt.trim();
  if (!baseAlt) return image.label?.trim() || "LovyBee product image";
  const sameCount = allImages.filter((item) => item.alt.trim() === baseAlt).length;
  if (sameCount <= 1) return baseAlt;
  const positionAmongDuplicates =
    allImages.slice(0, index + 1).filter((item) => item.alt.trim() === baseAlt).length;
  if (image.label?.trim()) {
    return `${baseAlt} — ${image.label.trim()} (${positionAmongDuplicates} of ${sameCount})`;
  }
  return `${baseAlt} (${positionAmongDuplicates} of ${sameCount}, view ${index + 1} of ${total})`;
}

/**
 * Enrich short factual product descriptions strictly from confirmed catalogue
 * fields without inventing claims, ratings, or availability.
 */
export function buildProductMetaDescription(product: Product): string {
  const base = product.shortDescription.trim().replace(/\s+/g, " ");
  if (base.length >= 105) {
    return base.length <= 160 ? base : `${base.slice(0, 157).trimEnd()}…`;
  }
  const categoryName = categoryConfigs[product.category].name;
  const subName = getSubcategoryName(product.subcategory);
  const parts = [base.endsWith(".") ? base : `${base}.`, `${subName} (${categoryName}) by ${siteConfig.brand.name}.`];
  if (product.sku) {
    parts.push(`SKU ${product.sku}.`);
  }
  const combined = parts.join(" ");
  return combined.length <= 160 ? combined : `${combined.slice(0, 157).trimEnd()}…`;
}

export function buildPageMetadata({
  title,
  description,
  path,
  image = siteConfig.brand.logo.src,
  imageAlt,
  absoluteTitle = false,
  index,
  follow,
  ogType = "website",
}: PageMetadataOptions): Metadata {
  const canonical = buildCanonicalUrl(path);
  const absoluteImage = absoluteAssetUrl(image);
  const alt =
    imageAlt ?? (image === siteConfig.brand.logo.src ? siteConfig.brand.logo.alt : undefined) ??
    (title.includes(siteConfig.brand.name)
      ? title
      : `${title} — ${siteConfig.brand.name}`);
  const allowIndex = siteConfig.allowIndexing && index !== false;
  const allowFollow = siteConfig.allowIndexing && follow !== false;

  return {
    title: absoluteTitle || title.toLowerCase().includes("lovybee") ? { absolute: title } : title,
    description,
    alternates: {
      canonical,
    },
    robots: {
      index: allowIndex,
      follow: allowFollow,
      googleBot: {
        index: allowIndex,
        follow: allowFollow,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: siteConfig.brand.name,
      locale: siteConfig.locale,
      type: ogType,
      images: [
        {
          url: absoluteImage,
          alt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [
        {
          url: absoluteImage,
          alt,
        },
      ],
    },
  };
}

export function buildOrganizationNode() {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: siteConfig.brand.name,
    alternateName: [...siteConfig.brand.alternateNames],
    url: `${siteConfig.siteUrl}/`,
    logo: {
      "@type": "ImageObject",
      "@id": `${siteConfig.siteUrl}/#logo`,
      url: absoluteAssetUrl(siteConfig.brand.logo.src),
      caption: siteConfig.brand.logo.alt,
    },
    image: { "@id": `${siteConfig.siteUrl}/#logo` },
    description: siteConfig.brand.shortDescription,
    slogan: siteConfig.brand.tagline,
    areaServed: {
      "@type": "Country",
      name: "India",
    },
    ...(siteConfig.social.instagramVerified ? { sameAs: [siteConfig.social.instagramUrl] } : {}),
    ...(siteConfig.contact.email || siteConfig.contact.phone
      ? {
          contactPoint: {
            "@type": "ContactPoint",
            contactType: "customer support",
            areaServed: "IN",
            availableLanguage: ["English"],
            ...(siteConfig.contact.email ? { email: siteConfig.contact.email } : {}),
            ...(siteConfig.contact.phone ? { telephone: siteConfig.contact.phone } : {}),
          },
        }
      : {}),
  };
}

export function buildWebSiteNode() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: `${siteConfig.siteUrl}/`,
    name: siteConfig.brand.name,
    description: siteConfig.brand.shortDescription,
    inLanguage: siteConfig.language,
    publisher: { "@id": ORG_ID },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteConfig.siteUrl}/shop/?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

/** Root JSON-LD graph embedded once in layout.tsx. */
export function buildRootJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [buildOrganizationNode(), buildWebSiteNode()],
  };
}

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    ...buildOrganizationNode(),
  };
}

export function buildBreadcrumbNode(path: string, items: BreadcrumbNode[]) {
  return {
    "@type": "BreadcrumbList",
    "@id": breadcrumbId(path),
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      ...(item.path ? { item: buildCanonicalUrl(item.path) } : {}),
    })),
  };
}

export function buildWebPageJsonLd({
  type = "WebPage",
  name,
  description,
  path,
  breadcrumbs,
  mainEntityId,
  dateModified,
}: {
  type?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";
  name: string;
  description: string;
  path: string;
  breadcrumbs?: BreadcrumbNode[];
  mainEntityId?: string;
  dateModified?: string;
}) {
  const url = buildCanonicalUrl(path);
  const graph: Record<string, unknown>[] = [
    {
      "@type": type,
      "@id": pageId(path),
      url,
      name,
      description,
      inLanguage: siteConfig.language,
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": ORG_ID },
      ...(dateModified ? { dateModified } : {}),
      ...(breadcrumbs?.length ? { breadcrumb: { "@id": breadcrumbId(path) } } : {}),
      ...(mainEntityId ? { mainEntity: { "@id": mainEntityId } } : {}),
    },
  ];
  if (breadcrumbs?.length) {
    graph.push(buildBreadcrumbNode(path, breadcrumbs));
  }
  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

export function buildCollectionJsonLd({
  name,
  description,
  path,
  products,
  breadcrumbs,
  dateModified,
}: {
  name: string;
  description: string;
  path: string;
  products: Product[];
  breadcrumbs: BreadcrumbNode[];
  dateModified?: string;
}) {
  const listId = `${buildCanonicalUrl(path)}#itemlist`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": pageId(path),
        url: buildCanonicalUrl(path),
        name,
        description,
        inLanguage: siteConfig.language,
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": ORG_ID },
        breadcrumb: { "@id": breadcrumbId(path) },
        mainEntity: { "@id": listId },
        ...(dateModified ? { dateModified } : {}),
      },
      buildBreadcrumbNode(path, breadcrumbs),
      {
        "@type": "ItemList",
        "@id": listId,
        name,
        numberOfItems: products.length,
        itemListElement: products.map((product, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          url: buildCanonicalUrl(`/products/${product.slug}/`),
          name: product.name,
        })),
      },
    ],
  };
}

export function buildFaqJsonLd(
  path: string,
  items: { question: string; answer: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${buildCanonicalUrl(path)}#faq`,
    inLanguage: siteConfig.language,
    mainEntity: items.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: {
        "@type": "Answer",
        text: answer,
      },
    })),
  };
}

export function buildProductJsonLd(product: Product, fresh?: CatalogSnapshot) {
  const category = categoryConfigs[product.category];
  const subName = getSubcategoryName(product.subcategory);
  const canonicalPath = `/products/${product.slug}/`;
  const url = buildCanonicalUrl(canonicalPath);
  const productEntityId = productId(product.slug);

  const photos = product.images.filter(isProductPhoto);
  const schemaImages = photos.map((img, idx, arr) => ({
    "@type": "ImageObject",
    url: absoluteAssetUrl(img.src),
    caption: buildContextualImageAlt(img, idx, arr.length, arr),
  }));

  const colorSpec = product.specifications?.find((s) => s.label.toLowerCase() === "colour" || s.label.toLowerCase() === "colours");
  const materialSpec = product.specifications?.find((s) => s.label.toLowerCase() === "material");

  const productNode: Record<string, unknown> = {
    "@type": "Product",
    "@id": productEntityId,
    name: product.name,
    description: product.detailedDescription || product.shortDescription,
    category: `${category.name} > ${subName}`,
    brand: { "@id": ORG_ID },
    url,
    mainEntityOfPage: { "@id": pageId(canonicalPath) },
    ...(product.sku ? { sku: product.sku } : {}),
    ...(colorSpec ? { color: colorSpec.value } : product.availableColours?.length ? { color: product.availableColours.join(", ") } : {}),
    ...(materialSpec ? { material: materialSpec.value } : {}),
    image: schemaImages,
    ...(product.specifications?.length
      ? {
          additionalProperty: product.specifications.map((spec) => ({
            "@type": "PropertyValue",
            name: spec.label,
            value: spec.value,
          })),
        }
      : {}),
  };

  // Only the request-scoped production handoff supplies fresh observations.
  const active = fresh?.products.find(p => p.wooId === product.wooId && p.sku === product.sku);
  function offerFields(option: string, sku: string | undefined, link: string) {
    if (!fresh || !active || !sku || !product.wooId || fresh.shop.origin !== "https://store.lovybee.com") return {};
    const key = active.slug + "|" + option;
    const map = fresh.shop.mapping[key], offer = fresh.offers[key];
    if (map?.parentId !== product.wooId || map.sku !== sku || map.id !== Number(option || product.wooId) ||
        !offer?.available || offer.id !== map.id || offer.max < 1 || !Number.isSafeInteger(offer.price.paise) ||
        offer.price.paise <= 0) return {};
    return { offers: {
      "@type": "Offer", url: link, seller: { "@id": ORG_ID },
      availability: "https://schema.org/InStock", priceCurrency: "INR",
      price: (offer.price.paise / 100).toFixed(2),
    } };
  }
  if (product.wooId && product.variants?.length && product.variants.every(v => v.sku && v.attributes?.length)) {
    const axes = new Map([["colour","color"],["color","color"],["size","size"],["material","material"],["pattern","pattern"]]);
    const axis = (name: string) => axes.get(name.toLowerCase().replace(/^pa_/, ""));
    const varies = new Set(product.variants.flatMap(v => v.attributes!.map(a => axis(a.name) ?? a.name)));
    const group = "woo-" + product.wooId;
    Object.assign(productNode, {
      "@type": "ProductGroup", productGroupID: group,
      variesBy: [...varies].map(a => axes.has(a) ? "https://schema.org/" + a : a),
      hasVariant: product.variants.map(v => {
        const link = url + "?variant=" + v.id;
        const image = product.images[v.imageIndex ?? 0] ?? product.featuredImage;
        const extra = v.attributes!.filter(a => !axis(a.name));
        return {
          "@type": "Product", "@id": link + "#product", url: link, sku: v.sku,
          name: product.name + " — " + v.name, description: product.shortDescription,
          image: absoluteAssetUrl(image.src), brand: { "@id": ORG_ID },
          ...Object.fromEntries(v.attributes!.filter(a => axis(a.name)).map(a => [axis(a.name), a.value])),
          ...(extra.length ? {additionalProperty: extra.map(a => ({"@type":"PropertyValue", ...a}))} : {}),
          ...offerFields(v.id, v.sku, link),
        };
      }),
    });
  } else if (!product.variants?.length) {
    Object.assign(productNode, offerFields("", product.sku, url));
  }

  const breadcrumbs: BreadcrumbNode[] = [
    { name: "Home", path: "/" },
    { name: category.name, path: category.href },
    { name: subName, path: categoryHref(product.subcategory) },
    { name: product.name, path: canonicalPath },
  ];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": pageId(canonicalPath),
        url,
        name: product.name,
        description: buildProductMetaDescription(product),
        inLanguage: siteConfig.language,
        isPartOf: { "@id": WEBSITE_ID },
        breadcrumb: { "@id": breadcrumbId(canonicalPath) },
        mainEntity: { "@id": productEntityId },
      },
      buildBreadcrumbNode(canonicalPath, breadcrumbs),
      productNode,
    ],
  };
}
