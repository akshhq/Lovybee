import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CatalogExplorer } from "@/components/CatalogExplorer";
import { JsonLd } from "@/components/JsonLd";
import { getVisibleProducts } from "@/lib/catalog";
import { buildCollectionJsonLd, buildPageMetadata } from "@/lib/seo";

const shopTitle = "All Products";
const shopDescription =
  "Every Lovy Bee product: 3D-printed lamps, controller stands and desk pieces, plus acne patches and Korean nails.";

export const metadata = buildPageMetadata({
  title: shopTitle,
  description: shopDescription,
  path: "/shop/",
});

export default function ShopAllPage() {
  const products = getVisibleProducts();
  const latestModified = products
    .map((product) => product.lastUpdated)
    .filter((value): value is string => Boolean(value))
    .sort()
    .at(-1);

  return (
    <div className="mx-auto max-w-[88rem] px-4 pb-16 pt-5 sm:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "All Products" }]} />

      <header className="mb-6 mt-4 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="mt-4 text-[clamp(2.4rem,5vw,4rem)] leading-[0.95] tracking-[-0.025em]">
            All Products
          </h1>
        </div>
        <p className="max-w-sm leading-relaxed text-ink-soft">
          Explore both collections, compare finishes and save your favourites.
        </p>
      </header>

      <Suspense fallback={<div className="h-96 animate-pulse rounded-[2rem] bg-paper-deep" />}>
        <CatalogExplorer />
      </Suspense>

      <JsonLd
        data={buildCollectionJsonLd({
          name: "All Products — Lovy Bee",
          description: shopDescription,
          path: "/shop/",
          products,
          breadcrumbs: [
            { name: "Home", path: "/" },
            { name: "All Products", path: "/shop/" },
          ],
          dateModified: latestModified,
        })}
      />
    </div>
  );
}
