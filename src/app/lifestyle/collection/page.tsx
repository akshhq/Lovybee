import { JsonLd } from "@/components/JsonLd";
import { CollectionListing } from "@/components/CollectionListing";
import { categoryConfigs, collectionHref } from "@/config/categories";
import { getVisibleProducts } from "@/lib/catalog";
import { buildCollectionJsonLd, buildPageMetadata } from "@/lib/seo";

const category = categoryConfigs["lifestyle"];
const path = collectionHref(category.slug);
const description =
  "Filter and compare all Lovy Bee Lifestyle pieces by category, finish and sort order — lamps, controller stands, idols and motorsport decor.";

export const metadata = buildPageMetadata({
  title: `${category.name} Collection`,
  description,
  path,
  image: category.coverImage,
  imageAlt: category.coverAlt,
});

export default function CollectionPage() {
  const products = getVisibleProducts().filter((p) => p.category === category.slug);
  const latestModified = products
    .map((product) => product.lastUpdated)
    .filter((value): value is string => Boolean(value))
    .sort()
    .at(-1);

  return (
    <>
      <CollectionListing categorySlug={category.slug} />
      <JsonLd
        data={buildCollectionJsonLd({
          name: `${category.name} Collection — Lovy Bee`,
          description,
          path,
          products,
          breadcrumbs: [
            { name: "Home", path: "/" },
            { name: category.name, path: category.href },
            { name: "Collection", path },
          ],
          dateModified: latestModified,
        })}
      />
    </>
  );
}
