import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export const dynamic = "force-static";

const DISALLOW_PRIVATE = [
  "/cart/",
  "/checkout/",
  "/account/",
  "/wishlist/",
  "/product/",
];

/**
 * Robots policy distinguishes indexing/staging builds from production releases.
 * Public content and CSS/JS assets remain crawlable for search and AI retrieval
 * bots when LB_INDEX_APPROVED="yes" on a gated production build. Utility/session routes stay disallowed.
 */
export default function robots(): MetadataRoute.Robots {
  const sitemap = `${siteConfig.siteUrl}/sitemap.xml`;

  if (!siteConfig.allowIndexing) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
      sitemap,
    };
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: DISALLOW_PRIVATE,
      },
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "GPTBot",
          "PerplexityBot",
          "ClaudeBot",
          "Applebot",
        ],
        allow: "/",
        disallow: DISALLOW_PRIVATE,
      },
    ],
    sitemap,
  };
}
