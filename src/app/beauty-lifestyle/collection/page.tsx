import { CollectionListing } from "@/components/CollectionListing";
import { categoryConfigs, collectionHref } from "@/config/categories";
import { buildPageMetadata } from "@/lib/seo";

const category = categoryConfigs["beauty-lifestyle"];

export const metadata = buildPageMetadata({
  title: `${category.name} Collection`,
  description: category.shortDescription,
  path: collectionHref(category.slug),
  image: category.coverImage,
});

export default function CollectionPage() {
  return <CollectionListing categorySlug={category.slug} />;
}
