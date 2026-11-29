import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { assetUrl } from "@/lib/assets";
import { getSubcategoryName } from "@/lib/catalog";
import type { Product } from "@/types/catalog";

interface ProductCardProps {
  product: Product;
  tone?: "editorial" | "beauty" | "3d";
}

export function ProductCard({ product, tone = "editorial" }: ProductCardProps) {
  const subcategoryName = getSubcategoryName(product.subcategory);
  const secondaryImage = product.images[1] ?? null;

  const effectiveTone =
    tone === "editorial"
      ? product.category === "beauty-lifestyle"
        ? "beauty"
        : "3d"
      : tone;

  const isBeauty = effectiveTone === "beauty";

  return (
    <article className="group flex flex-col">
      <Link
        href={`/products/${product.slug}/`}
        className={`relative block aspect-square overflow-hidden ${
          isBeauty ? "rounded-xl bg-[#FCEBF1]" : "bg-[#EAE4D7]"
        }`}
      >
        <img
          src={assetUrl(product.featuredImage.src)}
          alt={product.featuredImage.alt}
          loading="lazy"
          className={`w-full h-full object-cover transition-all duration-500 ease-[var(--ease-editorial)] ${
            secondaryImage
              ? "group-hover:opacity-0 group-hover:scale-[1.02]"
              : "group-hover:scale-[1.02]"
          }`}
        />
        {secondaryImage && (
          <img
            src={assetUrl(secondaryImage.src)}
            alt={secondaryImage.alt}
            loading="lazy"
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-0 scale-[1.01] transition-all duration-500 ease-[var(--ease-editorial)] group-hover:opacity-100 group-hover:scale-100"
          />
        )}
      </Link>

      <div className="pt-3.5 space-y-1.5">
        <div className="flex items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
          <span>{subcategoryName}</span>
          <ArrowUpRight
            className="w-3.5 h-3.5 opacity-0 -translate-x-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 text-[var(--ink)]"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </div>

        <h3 className="font-display text-[17px] sm:text-lg font-semibold text-[var(--ink)] leading-snug">
          <Link
            href={`/products/${product.slug}/`}
            className="hover:text-[var(--accent)] transition-colors"
          >
            {product.name}
          </Link>
        </h3>

        {product.variants && product.variants.length > 0 && (
          <div className="flex items-center gap-1.5 pt-1" aria-label="Available colour options">
            {product.variants.map((variant) => (
              <span
                key={variant.id}
                title={variant.name}
                className="w-3 h-3 rounded-full border border-black/20"
                style={{ backgroundColor: variant.swatchHex ?? "#F3BCD0" }}
              />
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
