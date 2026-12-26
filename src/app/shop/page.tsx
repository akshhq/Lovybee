import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CatalogExplorer } from "@/components/CatalogExplorer";

import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "All pieces",
  description:
    "Every Lovy Bee product: 3D-printed lamps, controller stands and desk pieces, plus acne patches and Korean nails.",
  path: "/shop/",
});

export default function ShopAllPage() {

  return (
    <div className="mx-auto max-w-[88rem] px-4 pb-16 pt-5 sm:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "All pieces" }]} />

      <header className="mb-6 mt-4 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>

          <h1 className="mt-4 text-[clamp(2.4rem,5vw,4rem)] leading-[0.95] tracking-[-0.025em]">
            All Pieces
          </h1>
        </div>
        <p className="max-w-sm leading-relaxed text-ink-soft">
          Explore both collections, compare finishes and save your favourites.
        </p>
      </header>

      <Suspense fallback={<div className="h-96 animate-pulse rounded-[2rem] bg-paper-deep" />}>
        <CatalogExplorer />
      </Suspense>
    </div>
  );
}
