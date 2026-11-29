import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { categoryConfigs } from "@/config/categories";
import { assetUrl } from "@/lib/assets";
import { getSubcategoryName, hasMarketplaceUrl } from "@/lib/catalog";
import type { Product } from "@/types/catalog";

export function ProductCard({ product }: { product: Product }) {
  const category = categoryConfigs[product.category];
  const subcategoryName = getSubcategoryName(product.subcategory);
  const secondaryImage = product.images[1] ?? null;
  const marketplaces = hasMarketplaceUrl(product);
  const is3D = product.category === "3d-creations";

  return (
    <article
      className={`group flex flex-col rounded-3xl overflow-hidden bg-white border transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card)] ${
        is3D
          ? "border-[#252525]/10"
          : "border-[#E89AB5]/30"
      }`}
    >
      <Link
        href={`/products/${product.slug}/`}
        className={`relative aspect-[4/4] overflow-hidden ${
          is3D ? "bg-[#F5EFEA]" : "bg-[#FFF1F5]"
        }`}
      >
        <img
          src={assetUrl(product.featuredImage.src)}
          alt={product.featuredImage.alt}
          loading="lazy"
          className={`w-full h-full object-cover transition-all duration-500 ${
            secondaryImage
              ? "group-hover:opacity-0 group-hover:scale-[1.03]"
              : "group-hover:scale-[1.04]"
          }`}
        />
        {secondaryImage && (
          <img
            src={assetUrl(secondaryImage.src)}
            alt={secondaryImage.alt}
            loading="lazy"
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-0 scale-[1.02] transition-all duration-500 group-hover:opacity-100 group-hover:scale-100"
          />
        )}

        {product.badge && (
          <span
            className={`absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide shadow-sm ${
              is3D
                ? "bg-[#252525]/90 text-[#FFF9F5]"
                : "bg-[#923D62] text-white"
            }`}
          >
            {product.badge}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5 gap-2.5">
        <div className="flex items-center justify-between gap-2 text-[11px] font-medium">
          <span
            className={`px-2.5 py-0.5 rounded-full ${
              is3D
                ? "bg-[#F3ECE4] text-[#5D564F]"
                : "bg-[#F6E7F2] text-[#923D62]"
            }`}
          >
            {subcategoryName}
          </span>
          <span className="text-[#7D7177] truncate">{category.name}</span>
        </div>

        <h3 className="font-display text-base sm:text-lg font-semibold text-[#252525] leading-snug line-clamp-2">
          <Link
            href={`/products/${product.slug}/`}
            className="hover:text-[#923D62] transition-colors"
          >
            {product.name}
          </Link>
        </h3>

        <p className="text-xs sm:text-sm text-[#5E5459] leading-relaxed line-clamp-2">
          {product.shortDescription}
        </p>

        <div className="mt-auto pt-3 border-t border-[#252525]/8 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {marketplaces.amazon && (
              <span className="px-2 py-0.5 rounded-md bg-[#FFF4E0] text-[#8A4B00] text-[10px] font-semibold">
                Amazon
              </span>
            )}
            {marketplaces.flipkart && (
              <span className="px-2 py-0.5 rounded-md bg-[#E8F1FE] text-[#1751B5] text-[10px] font-semibold">
                Flipkart
              </span>
            )}
            {!marketplaces.any && (
              <span className="text-[11px] font-medium text-[#7D7177]">
                Catalogue Showcase
              </span>
            )}
          </div>

          <Link
            href={`/products/${product.slug}/`}
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#923D62] hover:text-[#7A3151] transition-colors shrink-0"
          >
            <span>View Product</span>
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
