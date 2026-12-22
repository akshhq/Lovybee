import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetailView } from "@/components/ProductDetailView";
import {
  getProductBySlug,
  getRelatedProducts,
  getVisibleProducts,
} from "@/lib/catalog";
import { buildPageMetadata, buildProductJsonLd } from "@/lib/seo";
import { isProductPhoto } from "@/lib/productMedia";
import { getTurntableFrames } from "@/lib/turntable";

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

  return buildPageMetadata({
    title: product.name,
    description: product.shortDescription,
    path: `/products/${product.slug}/`,
    image: product.images.find(isProductPhoto)?.src,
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
      <ProductDetailView
        product={product}
        relatedProducts={related}
        frames={getTurntableFrames(product)}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
