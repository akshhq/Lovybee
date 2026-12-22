import { CollectionStorefront } from "@/components/CollectionStorefront";
import { categoryConfigs } from "@/config/categories";
import { buildPageMetadata } from "@/lib/seo";

const category = categoryConfigs["skin-care-beauty"];

export const metadata = buildPageMetadata({
  title: category.name,
  description: category.shortDescription,
  path: category.href,
  image: category.coverImage,
});

export default function SkinCareBeautyPage() {
  return <CollectionStorefront categorySlug="skin-care-beauty" />;
}
