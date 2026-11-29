import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CatalogExplorer } from "@/components/CatalogExplorer";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Shop All Products",
  description:
    "Browse the complete Lovy Bee product catalogue across 3D Creations and Beauty & Lifestyle essentials.",
  path: "/shop/",
});

export default function ShopAllPage() {
  return (
    <div className="bg-[var(--bg-page)] min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-4">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Shop All" }]} />
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#923D62]">
              Complete Catalogue
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#252525]">
              Shop All Lovy Bee
            </h1>
            <p className="text-sm sm:text-base text-[#5E5459] leading-relaxed">
              Explore our sculptural 3D-printed creations and playful beauty &amp; lifestyle
              accessories. Select any product to view details and marketplace links.
            </p>
          </div>
        </div>

        <Suspense
          fallback={
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="aspect-[3/4] rounded-3xl bg-white/70 animate-pulse border border-[var(--border-subtle)]"
                />
              ))}
            </div>
          }
        >
          <CatalogExplorer />
        </Suspense>
      </div>
    </div>
  );
}
