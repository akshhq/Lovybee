"use client";

import { useState } from "react";
import { Reveal } from "@/components/MotionPrimitives";
import { categoryConfigs } from "@/config/categories";
import { getColourNames, getProductNumber, getSubcategoryName } from "@/lib/catalog";
import type { Product } from "@/types/catalog";
import { Breadcrumbs } from "./Breadcrumbs";
import { MarketplaceButtons } from "./MarketplaceButtons";
import { ProductGallery } from "./ProductGallery";
import { ProductGrid } from "./ProductGrid";

interface ProductDetailViewProps {
  product: Product;
  relatedProducts: Product[];
}

export function ProductDetailView({ product, relatedProducts }: ProductDetailViewProps) {
  const category = categoryConfigs[product.category];
  const subcategoryName = getSubcategoryName(product.subcategory);
  const is3D = product.category === "3d-creations";
  const number = getProductNumber(product);
  const colours = getColourNames(product);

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

  const specRows: { label: string; value: string }[] = [
    { label: "Catalogue No.", value: number },
    { label: "Shelf", value: category.name },
    { label: "Category", value: subcategoryName },
    ...(colours.length > 0 ? [{ label: "Finishes", value: colours.join(", ") }] : []),
    ...(product.specifications ?? []).filter((spec) => spec.label !== "Colours"),
  ];

  return (
    <div className="mx-auto max-w-[88rem] px-4 pb-24 pt-6 sm:px-8 sm:pt-8">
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

      <section className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="min-w-0 self-start lg:sticky lg:top-24 lg:col-span-7">
          <ProductGallery
            images={product.images}
            productName={product.name}
            activeIndex={selectedImageIndex}
            onSelectIndex={setSelectedImageIndex}
          />
        </div>

        <div className="min-w-0 space-y-8 lg:col-span-5">
          <header className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-ink ${
                  is3D ? "bg-glow/85" : "bg-blush"
                }`}
              >
                No. {number} · {subcategoryName}
              </span>
              {product.badge && (
                <span className="eyebrow-pill">{product.badge}</span>
              )}
            </div>

            <h1 className="break-words text-[clamp(1.85rem,3vw,2.65rem)] leading-[1.06]">
              {product.name}
            </h1>

            <p className="text-[1rem] leading-relaxed text-ink-soft">
              {product.shortDescription}
            </p>

            {product.optionalPrice && (
              <p className="font-display text-2xl text-berry">{product.optionalPrice}</p>
            )}
          </header>

          {product.variants && product.variants.length > 0 && (
            <div className="space-y-3">
              <p className="label text-ink-soft">
                Colour: <span className="text-ink">{selectedVariant?.name}</span>
              </p>
              <div className="flex flex-wrap gap-2.5" role="group" aria-label="Colour">
                {product.variants.map((variant) => {
                  const active = variant.id === selectedVariantId;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleVariantChange(variant.id, variant.imageIndex)}
                      className={`inline-flex min-h-11 items-center gap-2.5 rounded-full px-4 py-2 text-xs font-medium uppercase tracking-wider transition-all duration-300 ease-[var(--ease-agency)] cursor-pointer ${
                        active
                          ? "bg-ink text-paper shadow-sm"
                          : "bg-white text-ink ring-1 ring-ink/12 hover:bg-paper-deep"
                      }`}
                    >
                      {variant.swatchHex && (
                        <span
                          aria-hidden="true"
                          className="h-3.5 w-3.5 rounded-full ring-1 ring-ink/25"
                          style={{ backgroundColor: variant.swatchHex }}
                        />
                      )}
                      <span>{variant.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="bezel-outer-sm">
            <div className="bezel-inner-sm bg-paper-deep p-6 sm:p-7">
              <span className="eyebrow-pill">Where to buy</span>
              <div className="mt-4">
                <MarketplaceButtons
                  productName={product.name}
                  amazonUrl={activeAmazonUrl}
                  flipkartUrl={activeFlipkartUrl}
                />
              </div>
            </div>
          </div>

          <div className="bezel-outer-sm">
            <div className="bezel-inner-sm bg-white p-6">
              <h2 className="label mb-4 text-ink-soft">Specification sheet</h2>
              <dl className="divide-y divide-ink/[0.08]">
                {specRows.map((row) => (
                  <div key={row.label} className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="label shrink-0 text-ink-soft">{row.label}</dt>
                    <dd className="text-right text-[0.95rem] text-ink">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="label text-ink-soft">About this piece</h2>
            <p className="text-[0.98rem] leading-relaxed text-ink">{product.detailedDescription}</p>
          </div>

          <div className="space-y-3">
            <h2 className="label text-ink-soft">Craft details</h2>
            <ul className="space-y-2.5">
              {product.keyFeatures.map((feature) => (
                <li key={feature} className="flex gap-3 text-[0.95rem] leading-snug text-ink">
                  <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-berry" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          {product.usageInfo && (
            <div className="rounded-2xl bg-paper-deep p-5 ring-1 ring-ink/[0.08]">
              <h2 className="label mb-1.5 text-ink">Use &amp; care</h2>
              <p className="text-[0.95rem] leading-relaxed text-ink-soft">{product.usageInfo}</p>
            </div>
          )}
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <section className="mt-24 pt-8">
          <Reveal>
            <div className="mb-10 flex items-end justify-between gap-4">
              <div>
                <span className="eyebrow-pill">More in {category.name}</span>
                <h2 className="mt-3 text-3xl text-ink">Related pieces</h2>
              </div>
            </div>
            <ProductGrid products={relatedProducts} />
          </Reveal>
        </section>
      )}
    </div>
  );
}
