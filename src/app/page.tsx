import { JsonLd } from "@/components/JsonLd";
import { StorefrontHome } from "@/components/StorefrontHome";
import { getFeaturedProducts, getVisibleProducts } from "@/lib/catalog";
import { buildCollectionJsonLd, buildPageMetadata } from "@/lib/seo";

const homeTitle = "Lovy Bee — Skin care & Beauty and Lifestyle";
const homeDescription =
  "Explore Lovy Bee lamps, controller stands, acne patches and Korean nails, or enquire about a custom 3D print.";

export const metadata = buildPageMetadata({
  title: homeTitle,
  absoluteTitle: true,
  description: homeDescription,
  path: "/",
});

export default function HomePage() {
  const visible = getVisibleProducts();
  const featured = getFeaturedProducts(8);
  const latestModified = visible
    .map((product) => product.lastUpdated)
    .filter((value): value is string => Boolean(value))
    .sort()
    .at(-1);

  return (
    <>
      <StorefrontHome />
      <JsonLd
        data={buildCollectionJsonLd({
          name: homeTitle,
          description: homeDescription,
          path: "/",
          products: featured.length ? featured : visible.slice(0, 8),
          breadcrumbs: [{ name: "Home", path: "/" }],
          dateModified: latestModified,
        })}
      />
    </>
  );
}
