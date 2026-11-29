import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CatalogExplorer } from "@/components/CatalogExplorer";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Shop All Products",
  description:
    "Browse the complete Lovy Bee product catalogue across Beauty & Lifestyle and 3D Creations.",
  path: "/shop/",
});

export default function ShopAllPage() {
  return (
    <div className="bg-[var(--bg-page)] min-h-screen py-8 sm:py-12">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-8">
        <div className="space-y-4 border-b border-[var(--rule)] pb-6">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Shop All" }]} />
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.02em] text-[var(--ink)]">
              All Products
            </h1>
            <p className="text-sm text-[var(--ink-muted)] max-w-md leading-relaxed">
              Every 3D creation and beauty &amp; lifestyle item in the current Lovy Bee catalogue.
            </p>
          </div>
        </div>

        <Suspense
          fallback={
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="aspect-square bg-[var(--bg-subtle)] animate-pulse"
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
