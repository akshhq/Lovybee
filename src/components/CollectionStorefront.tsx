import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CatalogExplorer } from "@/components/CatalogExplorer";
import { HeroEntrance } from "@/components/MotionPrimitives";
import { categoryConfigs } from "@/config/categories";
import { assetUrl } from "@/lib/assets";
import type { PrimaryCategorySlug } from "@/types/catalog";

export function CollectionStorefront({
  categorySlug,
}: {
  categorySlug: PrimaryCategorySlug;
}) {
  const category = categoryConfigs[categorySlug];

  return (
    <div data-theme={category.theme} className="bg-[var(--bg-page)] min-h-screen">
      {/* Collection Hero */}
      <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-soft)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: category.name },
            ]}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <HeroEntrance className="lg:col-span-7 space-y-4">
              <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#252525] leading-tight">
                {category.name}
              </h1>
              <p className="text-lg font-medium text-[#252525]/85">
                {category.headline}
              </p>
              <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed max-w-2xl">
                {category.editorialDescription}
              </p>
            </HeroEntrance>

            <HeroEntrance delay={0.08} className="lg:col-span-5">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-white shadow-[var(--shadow-card)]">
                <img
                  src={assetUrl(category.coverImage)}
                  alt={category.coverAlt}
                  className="w-full h-full object-cover"
                />
              </div>
            </HeroEntrance>
          </div>

          {/* Hairline-divided Collection Highlights (no boxed card clutter) */}
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] pt-6">
            {category.highlights.map((item) => (
              <div
                key={item.title}
                className="py-3 md:py-0 md:px-6 first:md:pl-0 last:md:pr-0 space-y-1"
              >
                <h2 className="font-display text-lg font-semibold text-[#252525]">
                  {item.title}
                </h2>
                <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Filtered Collection Catalogue */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <Suspense
          fallback={
            <div className="h-64 rounded-2xl bg-white/70 animate-pulse border border-[var(--border-subtle)]" />
          }
        >
          <CatalogExplorer lockedCategory={categorySlug} />
        </Suspense>
      </section>
    </div>
  );
}
