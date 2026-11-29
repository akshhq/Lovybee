import { ThreeDCollectionView } from "@/components/ThreeDCollectionView";
import { categoryConfigs } from "@/config/categories";
import { buildPageMetadata } from "@/lib/seo";

const category = categoryConfigs["3d-creations"];

export const metadata = buildPageMetadata({
  title: category.name,
  description: category.shortDescription,
  path: category.href,
  image: category.coverImage,
});

export default function ThreeDCreationsPage() {
  return <ThreeDCollectionView />;
}
