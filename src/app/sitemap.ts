import { siteConfig } from "@/config/site";
import { discoveryMap } from "@/lib/discovery";

export const dynamic = "force-static";

export default function sitemap() {
  return discoveryMap(siteConfig.allowIndexing);
}
