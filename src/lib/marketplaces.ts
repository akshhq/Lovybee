export type Marketplace = "amazon" | "flipkart";

// Only explicit Indian marketplace product listings, never search pages or short links.
export function safeMarketplaceUrl(value: string | undefined, marketplace: Marketplace): string | undefined {
  if (!value) return;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.port) return;
    const path = url.pathname;
    if (marketplace === "amazon") {
      if (!["amazon.in", "www.amazon.in"].includes(url.hostname) ||
          !/^(?:\/[^/]+)*\/(?:dp|gp\/product)\/[A-Z0-9]{10}(?:\/ref=[^/]+)?\/?$/i.test(path)) return;
    } else if (!["flipkart.com", "www.flipkart.com"].includes(url.hostname) ||
        !/^(?:\/[^/]+)*\/p\/itm[a-z0-9]+\/?$/i.test(path)) return;
    return url.href;
  } catch {
    return;
  }
}
