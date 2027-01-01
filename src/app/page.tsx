import { HomeHero } from "@/components/HomeHero";
import { CategoryLinks } from "@/components/CategoryLinks";
import { JsonLd } from "@/components/JsonLd";
import { StorefrontHome } from "@/components/StorefrontHome";
import { getVisibleProducts } from "@/lib/catalog";
import { emptyShelves, selectHighlights } from "@/lib/shelves";
import { buildCollectionJsonLd, buildPageMetadata } from "@/lib/seo";

const homeTitle = "LovyBee | Skincare, Beauty & 3D-Printed Lifestyle Goods";
const homeDescription =
  "Explore LovyBee lamps, controller stands, acne patches and Korean nails, or enquire about a custom 3D print.";

export const metadata = buildPageMetadata({
  title: homeTitle,
  absoluteTitle: true,
  image: "/images/home/spiral-tablet.webp",
  imageAlt: "LovyBee blue Spiral Vase lamp and Heart & Star acne patches",
  description: homeDescription,
  path: "/",
});

export default function HomePage() {
  const visible = getVisibleProducts();
  const featured = selectHighlights(visible, emptyShelves).items;

  return (
    <>
      <HomeHero />
      <div className="campaign-paper">
        <StorefrontHome />
        <CategoryLinks />
      </div>
      <JsonLd
        data={buildCollectionJsonLd({
          name: homeTitle,
          description: homeDescription,
          path: "/",
          products: featured,
          breadcrumbs: [{ name: "Home", path: "/" }],
        })}
      />
    </>
  );
}
