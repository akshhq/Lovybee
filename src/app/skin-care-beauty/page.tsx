import { CategoryLinks } from "@/components/CategoryLinks";
import { JsonLd } from "@/components/JsonLd";
import { CollectionStorefront } from "@/components/CollectionStorefront";
import { categoryConfigs } from "@/config/categories";
import { getVisibleProducts } from "@/lib/catalog";
import { buildCollectionJsonLd, buildPageMetadata } from "@/lib/seo";

const category = categoryConfigs["skin-care-beauty"];
const description =
  "Explore the LovyBee Skin Care & Beauty showcase featuring heart and star acne patches and decorative Korean nail designs.";

export const metadata = buildPageMetadata({
  title: category.name,
  description,
  path: category.href,
  image: category.coverImage,
  imageAlt: category.coverAlt,
});

export default function SkinCareBeautyPage() {
  const products = getVisibleProducts().filter((p) => p.category === category.slug);

  return (
    <>
      <CollectionStorefront categorySlug="skin-care-beauty" />
      <CategoryLinks parent="skin-care-beauty" />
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
