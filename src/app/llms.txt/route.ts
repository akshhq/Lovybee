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
    `Region / Currency: India (${siteConfig.currency})`,
    `Full catalogue text: ${base}/llms-full.txt`,
    "",
    "- See the contact page for custom 3D printing enquiries.",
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
    `- [About LovyBee](${base}/about/): Brand overview and collection summary.`,
    `- [Contact & Customisation](${base}/contact/): Enquiries, Instagram link, and custom 3D printing requests.`,
    "",
    "## Products",
    "",
    ...products.map((p) => {
      const cat = categoryConfigs[p.category].name;
      const sub = getSubcategoryName(p.subcategory);
      const sku = p.sku ? ` · SKU ${p.sku}` : "";
      return `- [${p.name}](${base}/products/${p.slug}/): ${cat} / ${sub}${sku} — ${p.shortDescription}`;
    }),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
