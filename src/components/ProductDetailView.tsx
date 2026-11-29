"use client";

import { Check, Sparkles } from "lucide-react";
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
    <div data-theme={category.theme} className="bg-[var(--bg-page)] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12 sm:space-y-16">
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

        {/* Primary Product Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-6">
            <ProductGallery
              images={product.images}
              productName={product.name}
              activeIndex={selectedImageIndex}
              onSelectIndex={setSelectedImageIndex}
              is3D={is3D}
            />
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[var(--accent-soft)] text-[var(--accent)]">
                  {category.name}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-white border border-[var(--border-subtle)] text-[var(--ink-muted)]">
                  {subcategoryName}
                </span>
                {product.badge && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-[#923D62] text-white">
                    <Sparkles className="w-3 h-3" />
                    <span>{product.badge}</span>
                  </span>
                )}
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#252525] leading-tight">
                {product.name}
              </h1>

              <p className="text-base sm:text-lg text-[#4B4347] leading-relaxed">
                {product.shortDescription}
              </p>

              {product.optionalPrice && (
                <p className="text-xl font-semibold text-[#923D62]">
                  {product.optionalPrice}
                </p>
              )}
            </div>

            {/* Variants / Colours */}
            {product.variants && product.variants.length > 0 ? (
              <div className="space-y-2.5 pt-1">
                <div className="text-sm font-semibold text-[#252525]">
                  Available Option:{" "}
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
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium border transition-all ${
                          active
                            ? "border-[var(--accent)] bg-white text-[var(--ink)] shadow-sm ring-2 ring-[var(--accent)]/15"
                            : "border-[var(--border-subtle)] bg-white/70 text-[var(--ink-muted)] hover:bg-white"
                        }`}
                      >
                        {variant.swatchHex && (
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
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
                <div className="text-sm text-[var(--ink-muted)]">
                  <span className="font-semibold text-[var(--ink)]">Available Colour: </span>
                  {product.availableColours.join(", ")}
                </div>
              )
            )}

            {/* Marketplace Redirect Buttons */}
            <div className="p-5 sm:p-6 rounded-3xl bg-white border border-[var(--border-subtle)] shadow-[var(--shadow-soft)]">
              <MarketplaceButtons
                productName={product.name}
                amazonUrl={activeAmazonUrl}
                flipkartUrl={activeFlipkartUrl}
              />
            </div>

            {/* Detailed Description */}
            <div className="space-y-2.5">
              <h2 className="font-display text-xl font-semibold text-[#252525]">
                About This Product
              </h2>
              <p className="text-sm sm:text-base text-[#4B4347] leading-relaxed">
                {product.detailedDescription}
              </p>
            </div>

            {/* Key Features */}
            <div className="space-y-3">
              <h2 className="font-display text-xl font-semibold text-[#252525]">
                Key Highlights
              </h2>
              <ul className="space-y-2">
                {product.keyFeatures.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2.5 text-sm sm:text-base text-[#3A3437]"
                  >
                    <span className="mt-0.5 p-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] shrink-0">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Specifications (only when verified & supplied) */}
            {product.specifications && product.specifications.length > 0 && (
              <div className="space-y-3">
                <h2 className="font-display text-xl font-semibold text-[#252525]">
                  Specifications
                </h2>
                <dl className="rounded-2xl bg-white border border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
                  {product.specifications.map((spec) => (
                    <div
                      key={spec.label}
                      className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
                    >
                      <dt className="font-medium text-[var(--ink-muted)]">{spec.label}</dt>
                      <dd className="font-semibold text-[#252525] text-right">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {/* Usage Information */}
            {product.usageInfo && (
              <div className="rounded-2xl bg-[var(--bg-soft)] border border-[var(--border-subtle)] p-4 sm:p-5 space-y-1">
                <h2 className="text-sm font-semibold text-[#252525]">Usage &amp; Care</h2>
                <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                  {product.usageInfo}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="pt-8 border-t border-[var(--border-subtle)] space-y-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
                  More from {category.name}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#252525] mt-1">
                  You Might Also Like
                </h2>
              </div>
            </div>
            <ProductGrid products={relatedProducts} />
          </section>
        )}
      </div>
    </div>
  );
}
