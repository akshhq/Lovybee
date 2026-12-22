import { ArrowUpRight } from "@/components/BrandIcons";
import Link from "next/link";
import { assetUrl } from "@/lib/assets";
import { isProductPhoto, mainPhoto } from "@/lib/productMedia";
import {
  getColourNames,
  getProductNumber,
  getSubcategoryName,
} from "@/lib/catalog";
import type { Product } from "@/types/catalog";

export function ProductCard({ product }: { product: Product }) {
  const href = `/products/${product.slug}/`;
  const photo = mainPhoto(product);
  const alt = product.images.find((image) => image.src !== photo?.src && isProductPhoto(image));
  const is3D = product.category === "3d-creations";
  const colours = getColourNames(product);

  return (
    <article className={photo ? "group min-w-0" : "group min-w-0 self-start rounded-3xl bg-paper-deep p-6"}>
      {photo && (
        <Link href={href} aria-label={product.name} className="block">
          <div className="bezel-outer-sm transition-transform duration-700 ease-[var(--ease-agency)] group-hover:-translate-y-1">
            <div className="bezel-inner-sm relative aspect-square bg-paper-deep">
              <img
                src={assetUrl(photo.src)}
                alt={photo.alt}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-agency)] group-hover:scale-[1.03]"
              />
              {alt && (
                <img
                  src={assetUrl(alt.src)}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="plate-alt absolute inset-0 h-full w-full object-cover"
                />
              )}
            </div>
          </div>
        </Link>
      )}

      <div className="space-y-2 px-1 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="label text-[0.7rem] text-ink-soft">
            No. {getProductNumber(product)} · {getSubcategoryName(product.subcategory)}
          </span>
          {product.badge && (
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-ink ${
                is3D ? "bg-glow/85" : "bg-blush"
              }`}
            >
              {product.badge}
            </span>
          )}
        </div>

        <h3 className="text-[1.2rem] leading-snug text-ink">
          <Link
            href={href}
            className="inline-flex items-baseline gap-1.5 transition-colors duration-300 ease-[var(--ease-agency)] hover:text-berry"
          >
            <span>{product.name}</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 shrink-0 translate-y-[1px] opacity-0 transition-all duration-300 ease-[var(--ease-agency)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
              strokeWidth={1.35}
              aria-hidden="true"
            />
          </Link>
        </h3>

        <p className="line-clamp-2 text-[0.92rem] leading-relaxed text-ink-soft">
          {product.shortDescription}
        </p>

        {colours.length > 1 && (
          <p className="label pt-0.5 text-[0.7rem] text-ink-soft">
            {colours.length} finishes
          </p>
        )}
      </div>
    </article>
  );
}
