import { CollectionStorefront } from "@/components/CollectionStorefront";
import { categoryConfigs } from "@/config/categories";
import { buildPageMetadata } from "@/lib/seo";

const category = categoryConfigs["beauty-lifestyle"];

export const metadata = buildPageMetadata({
  title: category.name,
  description: category.shortDescription,
  path: category.href,
  image: category.coverImage,
});

export default function BeautyLifestylePage() {
  return <CollectionStorefront categorySlug="beauty-lifestyle" />;
}
