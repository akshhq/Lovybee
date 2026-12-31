import { JsonLd } from "@/components/JsonLd";
import { CollectionListing } from "@/components/CollectionListing";
import { categoryConfigs, collectionHref } from "@/config/categories";
import { getVisibleProducts } from "@/lib/catalog";
import { buildCollectionJsonLd, buildPageMetadata } from "@/lib/seo";

const category = categoryConfigs["lifestyle"];
const path = collectionHref(category.slug);
const description =
  "Filter and compare all LovyBee Lifestyle pieces by category, finish and sort order — lamps, controller stands, idols and motorsport decor.";

export const metadata = buildPageMetadata({
  title: `${category.name} Collection`,
  description,
  path,
  image: category.coverImage,
  imageAlt: category.coverAlt,
});

export default function CollectionPage() {
  const products = getVisibleProducts().filter((p) => p.category === category.slug);

  return (
    <>
      <CollectionListing categorySlug={category.slug} />
      <JsonLd
        data={buildCollectionJsonLd({
          name: `${category.name} Collection — LovyBee`,
          description,
          path,
          products,
          breadcrumbs: [
            { name: "Home", path: "/" },
            { name: category.name, path: category.href },
            { name: "Collection", path },
          ],
        })}
      />
    </>
  );
}
