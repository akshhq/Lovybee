import { ArrowRight } from "@/components/BrandIcons";
import Link from "next/link";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CatalogExplorer } from "@/components/CatalogExplorer";
import { Reveal } from "@/components/MotionPrimitives";
import { categoryConfigs } from "@/config/categories";
import { assetUrl } from "@/lib/assets";
import { countByCategory, countBySubcategory } from "@/lib/catalog";
import type { PrimaryCategorySlug } from "@/types/catalog";

export function CollectionStorefront({ categorySlug }: { categorySlug: PrimaryCategorySlug }) {
  const category = categoryConfigs[categorySlug];
  const is3D = categorySlug === "3d-creations";
  const [first, ...rest] = category.name.split(" ");

  return (
    <div>
      <section className={is3D ? "lamp-room on-dark" : "blush-room"}>
        <div className="mx-auto max-w-[88rem] px-4 pb-20 pt-8 sm:px-8 lg:pb-28 lg:pt-12">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: category.name }]} />

          <div className="mt-8 grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="min-w-0 lg:col-span-7">
              <span className="eyebrow-pill">
                {category.eyebrow} · {countByCategory(categorySlug)} pieces
              </span>
              <h1 className="mt-5 text-[clamp(2.5rem,5.4vw,4.5rem)] leading-[0.94] tracking-[-0.025em]">
                {is3D ? (
                  <>
                    <span className="layered layered-glow">{first}</span> {rest.join(" ")}
                  </>
                ) : (
                  category.name
                )}
              </h1>
              <p className="mt-6 max-w-xl text-xl leading-snug">{category.headline}</p>
              <p
                className={`mt-4 max-w-xl text-[0.98rem] leading-relaxed ${
                  is3D ? "text-paper/80" : "text-ink/85"
                }`}
              >
                {category.editorialDescription}
              </p>
            </div>

            <div className="min-w-0 lg:col-span-5">
              <div className={is3D ? "bezel-outer-dark" : "bezel-outer bg-white/55"}>
                <div className={`aspect-[4/3] ${is3D ? "bezel-inner-dark" : "bezel-inner"}`}>
                  <img
                    src={assetUrl(category.coverImage)}
                    alt={category.coverAlt}
                    className="h-full w-full object-cover"
                    fetchPriority="high"
                  />
                </div>
              </div>

              <ul className="mt-6 space-y-2.5">
                {category.subcategories.map((sub) => (
                  <li key={sub.slug}>
                    <Link
                      href={`/shop/?category=${category.slug}&subcategory=${sub.slug}`}
                      className={`group flex items-center justify-between gap-4 rounded-2xl px-4 py-3.5 transition-all duration-500 ease-[var(--ease-agency)] ${
                        is3D
                          ? "bg-white/[0.05] ring-1 ring-white/10 hover:bg-white/[0.1]"
                          : "bg-white/75 ring-1 ring-ink/8 hover:bg-white"
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="block text-[0.95rem] font-semibold">{sub.name}</span>
                        <span className="block truncate text-[0.84rem] opacity-80">
                          {sub.description}
                        </span>
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-current/10 px-3 py-1 text-xs font-medium tabular-nums">
                        <span>{countBySubcategory(sub.slug)}</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-500 ease-[var(--ease-agency)] group-hover:translate-x-0.5"
                          strokeWidth={1.35}
                          aria-hidden="true"
                        />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[88rem] px-4 py-24 sm:px-8">
        <Reveal>
          <Suspense fallback={<div className="h-72 animate-pulse rounded-[2rem] bg-paper-deep" />}>
            <CatalogExplorer lockedCategory={categorySlug} />
          </Suspense>
        </Reveal>
      </section>
    </div>
  );
}
