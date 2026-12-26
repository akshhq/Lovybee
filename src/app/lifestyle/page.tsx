import { JsonLd } from "@/components/JsonLd";
import { CollectionStorefront } from "@/components/CollectionStorefront";
import { categoryConfigs } from "@/config/categories";
import { getVisibleProducts } from "@/lib/catalog";
import { buildCollectionJsonLd, buildPageMetadata } from "@/lib/seo";

const category = categoryConfigs["lifestyle"];
const description =
  "Browse the Lovy Bee Lifestyle showcase: 3D-printed spiral vase lamps, PlayStation controller stands, dashboard idols and motorsport decor.";

export const metadata = buildPageMetadata({
  title: category.name,
  description,
  path: category.href,
  image: category.coverImage,
  imageAlt: category.coverAlt,
});

export default function LifestylePage() {
  const products = getVisibleProducts().filter((p) => p.category === category.slug);
  const latestModified = products
    .map((product) => product.lastUpdated)
    .filter((value): value is string => Boolean(value))
    .sort()
    .at(-1);

  return (
    <>
      <CollectionStorefront categorySlug="lifestyle" />
      <JsonLd
        data={buildCollectionJsonLd({
          name: `${category.name} — Lovy Bee`,
          description,
          path: category.href,
          products,
          breadcrumbs: [
            { name: "Home", path: "/" },
            { name: category.name, path: category.href },
          ],
          dateModified: latestModified,
        })}
      />
    </>
  );
}
