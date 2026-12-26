import { JsonLd } from "@/components/JsonLd";
import { CollectionStorefront } from "@/components/CollectionStorefront";
import { categoryConfigs } from "@/config/categories";
import { getVisibleProducts } from "@/lib/catalog";
import { buildCollectionJsonLd, buildPageMetadata } from "@/lib/seo";

const category = categoryConfigs["skin-care-beauty"];
const description =
  "Explore the Lovy Bee Skin care & Beauty showcase featuring heart and star acne patches and decorative Korean nail designs.";

export const metadata = buildPageMetadata({
  title: category.name,
  description,
  path: category.href,
  image: category.coverImage,
  imageAlt: category.coverAlt,
});

export default function SkinCareBeautyPage() {
  const products = getVisibleProducts().filter((p) => p.category === category.slug);
  const latestModified = products
    .map((product) => product.lastUpdated)
    .filter((value): value is string => Boolean(value))
    .sort()
    .at(-1);

  return (
    <>
      <CollectionStorefront categorySlug="skin-care-beauty" />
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
