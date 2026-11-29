import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CatalogExplorer } from "@/components/CatalogExplorer";
import { categoryConfigs } from "@/config/categories";
import { assetUrl } from "@/lib/assets";

export function ThreeDCollectionView() {
  const category = categoryConfigs["3d-creations"];

  return (
    <div data-theme="3d" className="bg-[var(--bg-page)] text-[var(--ink)] min-h-screen">
      {/* Architectural Header on Warm Stone Plaster (#F4F0E7) */}
      <section className="border-b border-[var(--rule)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-12 space-y-10">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: category.name },
            ]}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[var(--rule)] pb-10">
            <div className="lg:col-span-7">
              <h1 className="font-display text-4xl sm:text-6xl lg:text-[4.25rem] font-semibold tracking-[-0.03em] leading-[0.98] text-[#292923]">
                3D Creations.
              </h1>
            </div>

            <div className="lg:col-span-5 space-y-3">
              <p className="text-base sm:text-lg font-medium text-[#292923]">
                {category.headline}
              </p>
              <p className="text-sm text-[#58574E] leading-relaxed">
                {category.editorialDescription}
              </p>
            </div>
          </div>

          {/* Sculptural Gallery Triptych celebrating Material & Form */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <Link
              href="/products/botanical-leaf-translucent-table-lamp/"
              className="md:col-span-5 aspect-[4/4] md:aspect-[4/5] bg-[#D7CAB7] overflow-hidden group"
            >
              <img
                src={assetUrl(
                  "/images/products/3d-creations/lamps-lighting/botanical-leaf-lamp-01.webp"
                )}
                alt="Botanical Leaf Translucent Table Lamp straight architectural view"
                className="w-full h-full object-cover transition-transform duration-700 ease-[var(--ease-editorial)] group-hover:scale-[1.02]"
              />
            </Link>

            <Link
              href="/products/mountain-peak-ambient-lamp/"
              className="md:col-span-4 aspect-[4/4] md:aspect-[4/5] bg-[#A6A995] overflow-hidden group"
            >
              <img
                src={assetUrl(
                  "/images/products/3d-creations/lamps-lighting/mountain-peak-lamp-01.webp"
                )}
                alt="Mountain Peak Ambient Lamp vertical ridge detail"
                className="w-full h-full object-cover transition-transform duration-700 ease-[var(--ease-editorial)] group-hover:scale-[1.02]"
              />
            </Link>

            <Link
              href="/products/playstation-symbols-controller-stand/"
              className="md:col-span-3 aspect-[4/4] md:aspect-[4/5] bg-[#292923] overflow-hidden group"
            >
              <img
                src={assetUrl(
                  "/images/products/3d-creations/gaming-accessories/playstation-icons-controller-stand-empty.webp"
                )}
                alt="PlayStation Symbols Controller Stand matte black geometric base"
                className="w-full h-full object-cover transition-transform duration-700 ease-[var(--ease-editorial)] group-hover:scale-[1.02]"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* Architectural Subcategory Index (#D7CAB7 Sand Band) */}
      <section className="bg-[#D7CAB7] border-b border-[var(--rule)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#292923]/15">
            {category.subcategories.map((sub, idx) => (
              <Link
                key={sub.slug}
                href={`/3d-creations/?subcategory=${sub.slug}#3d-catalogue`}
                className="group py-4 sm:px-6 first:sm:pl-0 last:sm:pr-0 flex flex-col justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <span className="text-xs font-medium tabular-nums text-[#292923]/65">
                    0{idx + 1}
                  </span>
                  <h2 className="font-display text-xl font-semibold text-[#292923] group-hover:underline underline-offset-4">
                    {sub.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#292923]/80 leading-relaxed">
                    {sub.description}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#292923]">
                  <span>Filter range</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Architectural Catalogue Grid */}
      <section
        id="3d-catalogue"
        className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-18"
      >
        <Suspense
          fallback={
            <div className="h-64 bg-[#FAF8F3] animate-pulse border border-[var(--rule)]" />
          }
        >
          <CatalogExplorer lockedCategory="3d-creations" tone="3d" />
        </Suspense>
      </section>
    </div>
  );
}
