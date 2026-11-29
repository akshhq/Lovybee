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
  const is3D = categorySlug === "3d-creations";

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
              <span
                className={`inline-block px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-[0.14em] ${
                  is3D
                    ? "bg-[#252525] text-[#FFF9F5]"
                    : "bg-[#E8DDF8] text-[#923D62]"
                }`}
              >
                {category.eyebrow}
              </span>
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
              <div className="aspect-[4/3] rounded-3xl overflow-hidden bg-white border border-[var(--border-subtle)] shadow-[var(--shadow-card)]">
                <img
                  src={assetUrl(category.coverImage)}
                  alt={category.coverAlt}
                  className="w-full h-full object-cover"
                />
              </div>
            </HeroEntrance>
          </div>

          {/* Collection Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {category.highlights.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl bg-white/85 border border-[var(--border-subtle)] p-5 space-y-1.5"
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
            <div className="h-64 rounded-3xl bg-white/70 animate-pulse border border-[var(--border-subtle)]" />
          }
        >
          <CatalogExplorer lockedCategory={categorySlug} />
        </Suspense>
      </section>
    </div>
  );
}
