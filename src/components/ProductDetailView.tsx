"use client";

import { useState } from "react";
import { categoryConfigs } from "@/config/categories";
import { getSubcategoryName } from "@/lib/catalog";
import type { Product } from "@/types/catalog";
import { Breadcrumbs } from "./Breadcrumbs";
import { MarketplaceButtons } from "./MarketplaceButtons";
import { ProductGallery } from "./ProductGallery";
import { ProductGrid } from "./ProductGrid";

interface ProductDetailViewProps {
  product: Product;
  relatedProducts: Product[];
}

export function ProductDetailView({
  product,
  relatedProducts,
}: ProductDetailViewProps) {
  const category = categoryConfigs[product.category];
  const subcategoryName = getSubcategoryName(product.subcategory);
  const is3D = product.category === "3d-creations";
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    product.variants?.[0]?.id ?? null
  );

  const selectedVariant = product.variants?.find((v) => v.id === selectedVariantId);
  const activeAmazonUrl = selectedVariant?.amazonUrl ?? product.amazonUrl;
  const activeFlipkartUrl = selectedVariant?.flipkartUrl ?? product.flipkartUrl;

  const handleVariantChange = (variantId: string, imageIndex?: number) => {
    setSelectedVariantId(variantId);
    if (typeof imageIndex === "number" && imageIndex >= 0 && imageIndex < product.images.length) {
      setSelectedImageIndex(imageIndex);
    }
  };

  return (
    <div data-theme={category.theme} className="bg-[var(--bg-page)] text-[var(--ink)]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-12 space-y-14 sm:space-y-20">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: category.name, href: category.href },
            {
              label: subcategoryName,
              href: `/shop/?category=${product.category}&subcategory=${product.subcategory}`,
            },
            { label: product.name },
          ]}
        />

        {/* Editorial Two-Column Product Spread */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          <div className="lg:col-span-7 lg:sticky lg:top-24">
            <ProductGallery
              images={product.images}
              productName={product.name}
              activeIndex={selectedImageIndex}
              onSelectIndex={setSelectedImageIndex}
              is3D={is3D}
            />
          </div>

          <div className="lg:col-span-5 space-y-7">
            <div className="space-y-3 border-b border-[var(--rule)] pb-6">
              <div className="text-xs font-medium text-[var(--ink-muted)]">
                {category.name} &mdash; {subcategoryName}
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-[var(--ink)] leading-[1.08]">
                {product.name}
              </h1>

              <p className="text-base text-[var(--ink-muted)] leading-relaxed">
                {product.shortDescription}
              </p>

              {product.optionalPrice && (
                <p className="text-xl font-semibold text-[var(--ink)] tabular-nums pt-1">
                  {product.optionalPrice}
                </p>
              )}
            </div>

            {/* Variant / Colour Selector */}
            {product.variants && product.variants.length > 0 ? (
              <div className="space-y-3 border-b border-[var(--rule)] pb-6">
                <div className="text-sm font-semibold text-[var(--ink)]">
                  Colour / Option:{" "}
                  <span className="font-normal text-[var(--ink-muted)]">
                    {selectedVariant?.name}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {product.variants.map((variant) => {
                    const active = variant.id === selectedVariantId;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => handleVariantChange(variant.id, variant.imageIndex)}
                        className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                          active
                            ? "border-[var(--ink)] bg-[var(--bg-surface)] text-[var(--ink)]"
                            : "border-[var(--rule)] bg-transparent text-[var(--ink-muted)] hover:border-[var(--ink)]"
                        }`}
                      >
                        {variant.swatchHex && (
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                            style={{ backgroundColor: variant.swatchHex }}
                            aria-hidden="true"
                          />
                        )}
                        <span>{variant.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              product.availableColours &&
              product.availableColours.length > 0 && (
                <div className="text-sm text-[var(--ink-muted)] border-b border-[var(--rule)] pb-5">
                  <span className="font-semibold text-[var(--ink)]">Colour: </span>
                  {product.availableColours.join(", ")}
                </div>
              )
            )}

            {/* Marketplace Redirects */}
            <div className="border-b border-[var(--rule)] pb-6">
              <MarketplaceButtons
                productName={product.name}
                amazonUrl={activeAmazonUrl}
                flipkartUrl={activeFlipkartUrl}
              />
            </div>

            {/* Product Details */}
            <div className="space-y-3">
              <h2 className="font-display text-lg font-semibold text-[var(--ink)]">
                Overview
              </h2>
              <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
                {product.detailedDescription}
              </p>
            </div>

            {/* Features */}
            <div className="space-y-3 border-t border-[var(--rule)] pt-5">
              <h2 className="font-display text-lg font-semibold text-[var(--ink)]">
                Details
              </h2>
              <ul className="space-y-2 list-disc list-inside text-sm text-[var(--ink-muted)]">
                {product.keyFeatures.map((feature) => (
                  <li key={feature} className="leading-relaxed">
                    <span className="text-[var(--ink)]">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Specifications (only when verified & supplied) */}
            {product.specifications && product.specifications.length > 0 && (
              <div className="space-y-3 border-t border-[var(--rule)] pt-5">
                <h2 className="font-display text-lg font-semibold text-[var(--ink)]">
                  Specifications
                </h2>
                <dl className="divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
                  {product.specifications.map((spec) => (
                    <div
                      key={spec.label}
                      className="flex items-center justify-between gap-4 py-2.5 text-sm"
                    >
                      <dt className="text-[var(--ink-muted)]">{spec.label}</dt>
                      <dd className="font-medium text-[var(--ink)] text-right">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {/* Usage & Care */}
            {product.usageInfo && (
              <details className="border-t border-[var(--rule)] pt-4" open>
                <summary className="font-display text-base font-semibold text-[var(--ink)] cursor-pointer select-none">
                  Usage &amp; Care
                </summary>
                <p className="mt-2 text-sm text-[var(--ink-muted)] leading-relaxed">
                  {product.usageInfo}
                </p>
              </details>
            )}
          </div>
        </section>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="pt-10 border-t border-[var(--rule)] space-y-8">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--ink)]">
              More in {category.name}
            </h2>
            <ProductGrid
              products={relatedProducts}
              tone={is3D ? "3d" : "beauty"}
            />
          </section>
        )}
      </div>
    </div>
  );
}
