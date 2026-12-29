import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { LiveProduct } from "@/components/LiveProduct";

import {
  getProductBySlug,
  getRelatedProducts,
  getVisibleProducts,
} from "@/lib/catalog";
import {
  buildPageMetadata,
  buildProductJsonLd,
  buildProductMetaDescription,
} from "@/lib/seo";
import { isProductPhoto } from "@/lib/productMedia";
import { getFrameRegistry } from "@/lib/turntable";

export const dynamicParams = false;

export function generateStaticParams() {
  return getVisibleProducts().map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) {
    return buildPageMetadata({
      title: "Product Not Found",
      description: "The requested Lovy Bee product could not be found.",
      path: `/products/${slug}/`,
    });
  }

  const primaryPhoto = product.images.find(isProductPhoto) ?? product.featuredImage;

  return buildPageMetadata({
    title: product.name,
    description: buildProductMetaDescription(product),
    path: `/products/${product.slug}/`,
    image: primaryPhoto?.src,
    imageAlt: primaryPhoto?.alt || product.featuredImage.alt,
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const related = getRelatedProducts(product, 4);
  const productJsonLd = buildProductJsonLd(product);

  return (
    <>
      <LiveProduct oldSlug={slug} originalSku={product.sku} original={product} related={related} frames={getFrameRegistry()}/>
      {<JsonLd data={productJsonLd} />}
    </>
  );
}
