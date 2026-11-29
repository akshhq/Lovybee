import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { assetUrl } from "@/lib/assets";
import { getSubcategoryName, hasMarketplaceUrl } from "@/lib/catalog";
import type { Product } from "@/types/catalog";

export function ProductCard({ product }: { product: Product }) {
  const subcategoryName = getSubcategoryName(product.subcategory);
  const secondaryImage = product.images[1] ?? null;
  const marketplaces = hasMarketplaceUrl(product);
  const is3D = product.category === "3d-creations";

  return (
    <article className="group flex flex-col rounded-2xl overflow-hidden bg-white border border-[#252525]/8 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-[var(--shadow-card)]">
      <Link
        href={`/products/${product.slug}/`}
        className={`relative aspect-square overflow-hidden ${
          is3D ? "bg-[#F4EFE9]" : "bg-[#FDF3F7]"
        }`}
      >
        <img
          src={assetUrl(product.featuredImage.src)}
          alt={product.featuredImage.alt}
          loading="lazy"
          className={`w-full h-full object-cover transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            secondaryImage
              ? "group-hover:opacity-0 group-hover:scale-[1.03]"
              : "group-hover:scale-[1.03]"
          }`}
        />
        {secondaryImage && (
          <img
            src={assetUrl(secondaryImage.src)}
            alt={secondaryImage.alt}
            loading="lazy"
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-0 scale-[1.02] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100 group-hover:scale-100"
          />
        )}

        {product.badge && (
          <span
            className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide ${
              is3D
                ? "bg-[#252525] text-[#FFF9F5]"
                : "bg-[#923D62] text-white"
            }`}
          >
            {product.badge}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5 gap-2">
        <span className="text-[11px] font-medium text-[var(--ink-muted)]">
          {subcategoryName}
        </span>

        <h3 className="font-display text-base sm:text-[17px] font-semibold text-[#252525] leading-snug line-clamp-2">
          <Link
            href={`/products/${product.slug}/`}
            className="hover:text-[#923D62] transition-colors"
          >
            {product.name}
          </Link>
        </h3>

        <p className="text-xs sm:text-[13px] text-[#5E5459] leading-relaxed line-clamp-2">
          {product.shortDescription}
        </p>

        {/* Colour swatches when product has variants */}
        {product.variants && product.variants.length > 0 && (
          <div className="flex items-center gap-1.5 pt-1">
            {product.variants.map((variant) => (
              <span
                key={variant.id}
                title={variant.name}
                className="w-3.5 h-3.5 rounded-full border border-black/15"
                style={{ backgroundColor: variant.swatchHex ?? "#E89AB5" }}
              />
            ))}
            <span className="text-[11px] text-[#6D5F66] ml-1">
              {product.variants.length} options
            </span>
          </div>
        )}

        <div className="mt-auto pt-3 flex items-center justify-between gap-2 border-t border-[#252525]/8">
          <div className="flex items-center gap-1.5">
            {marketplaces.amazon && (
              <span className="px-2 py-0.5 rounded bg-[#FFF4E0] text-[#8A4B00] text-[10px] font-semibold">
                Amazon
              </span>
            )}
            {marketplaces.flipkart && (
              <span className="px-2 py-0.5 rounded bg-[#E8F1FE] text-[#1751B5] text-[10px] font-semibold">
                Flipkart
              </span>
            )}
          </div>

          <Link
            href={`/products/${product.slug}/`}
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#252525] group-hover:text-[#923D62] transition-colors ml-auto"
          >
            <span>View Product</span>
            <ArrowUpRight
              className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.75}
            />
          </Link>
        </div>
      </div>
    </article>
  );
}
