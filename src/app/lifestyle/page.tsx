import { CategoryLinks } from "@/components/CategoryLinks";
import { JsonLd } from "@/components/JsonLd";
import { CollectionStorefront } from "@/components/CollectionStorefront";
import { categoryConfigs } from "@/config/categories";
import { getVisibleProducts } from "@/lib/catalog";
import { buildCollectionJsonLd, buildPageMetadata } from "@/lib/seo";

const category = categoryConfigs["lifestyle"];
const description =
  "Browse the LovyBee Lifestyle showcase: 3D-printed spiral vase lamps, PlayStation controller stands, dashboard idols and motorsport decor.";

export const metadata = buildPageMetadata({
  title: category.name,
  description,
  path: category.href,
  image: category.coverImage,
  imageAlt: category.coverAlt,
});

export default function LifestylePage() {
  const products = getVisibleProducts().filter((p) => p.category === category.slug);

  return (
    <>
      <CollectionStorefront categorySlug="lifestyle" />
      <CategoryLinks parent="lifestyle" />
      <JsonLd
        data={buildCollectionJsonLd({
          name: `${category.name} — LovyBee`,
          description,
          path: category.href,
          products,
          breadcrumbs: [
            { name: "Home", path: "/" },
            { name: category.name, path: category.href },
          ],
        })}
      />
    </>
  );
}
