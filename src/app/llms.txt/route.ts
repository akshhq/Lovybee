import { categoryConfigs, collectionHref, orderedCategories } from "@/config/categories";
import { siteConfig } from "@/config/site";
import { getSubcategoryName, getVisibleProducts } from "@/lib/catalog";

export const dynamic = "force-static";

export function GET() {
  const base = siteConfig.siteUrl;
  const products = getVisibleProducts();

  const lines: string[] = [
    `# ${siteConfig.brand.name}`,
    "",
    `> ${siteConfig.brand.shortDescription}`,
    "",
    `Website: ${base}/`,
    `Instagram: ${siteConfig.social.instagramUrl}`,
    `Region / Currency: India (${siteConfig.currency})`,
    `Sitemap: ${base}/sitemap.xml`,
    `Full catalogue text: ${base}/llms-full.txt`,
    "",
    "## Ordering & Availability Note",
    "",
    "- This site is Lovy Bee's official static product catalogue and discovery storefront.",
    "- Listed prices (in INR) reflect catalogue records where available. Live checkout stock, taxes, shipping, and delivery are confirmed only on active marketplace or store checkout channels.",
    "- Custom 3D printing enquiries are accepted via the Contact page.",
    "",
    "## Collections",
    "",
    ...orderedCategories.flatMap((cat) => [
      `- [${cat.name}](${base}${cat.href}): ${cat.shortDescription}`,
      `- [${cat.name} Collection Listing](${base}${collectionHref(cat.slug)}): Filterable listing for ${cat.name}.`,
    ]),
    "",
    "## Key Pages",
    "",
    `- [All Products](${base}/shop/): Complete filterable catalogue (${products.length} listed products).`,
    `- [About Lovy Bee](${base}/about/): Brand overview and collection summary.`,
    `- [Contact & Customisation](${base}/contact/): Enquiries, Instagram link, and custom 3D printing requests.`,
    `- [Privacy Policy](${base}/privacy-policy/): Draft privacy notice.`,
    `- [Terms of Use](${base}/terms/): Draft terms and marketplace purchase notice.`,
    "",
    "## Products",
    "",
    ...products.map((p) => {
      const cat = categoryConfigs[p.category].name;
      const sub = getSubcategoryName(p.subcategory);
      const price = typeof p.listedPrice === "number" ? ` · Listed ₹${p.listedPrice}` : p.wooId ? " · Check current store price" : " · Price on enquiry";
      const sku = p.sku ? ` · SKU ${p.sku}` : "";
      return `- [${p.name}](${base}/products/${p.slug}/): ${cat} / ${sub}${price}${sku} — ${p.shortDescription}`;
    }),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
