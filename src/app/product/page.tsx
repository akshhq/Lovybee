import { LiveProduct } from "@/components/LiveProduct";
import { buildPageMetadata } from "@/lib/seo";
import { getFrameRegistry } from "@/lib/turntable";

export const metadata = buildPageMetadata({
  title: "Product",
  description: "Explore the current LovyBee catalogue.",
  path: "/product/",
  index: false,
  follow: false,
});

export default function ProductPage() {
  return <LiveProduct frames={getFrameRegistry()} />;
}

export const dynamic = "force-dynamic";
