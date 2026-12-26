import { StorefrontHome } from "@/components/StorefrontHome";
import { buildPageMetadata } from "@/lib/seo";
export const metadata = buildPageMetadata({
  title: "Lovy Bee — Skin care & Beauty and Lifestyle",
  description: "Explore Lovy Bee lamps, controller stands, acne patches and keychains, or enquire about a custom 3D print.",
  path: "/",
});

export default function HomePage(){return <StorefrontHome/>;}
