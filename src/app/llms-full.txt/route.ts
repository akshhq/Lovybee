import { categoryConfigs, orderedCategories } from "@/config/categories";
import { siteConfig } from "@/config/site";
import { getActiveSubcategories, getSubcategoryName, getVisibleProducts } from "@/lib/catalog";

export const dynamic = "force-static";

export function GET() {
  const base = siteConfig.siteUrl;
  const products = getVisibleProducts();

  const sections: string[] = [
    `# ${siteConfig.brand.name} — Full Catalogue Reference`,
    "",
    `> ${siteConfig.brand.shortDescription}`,
    "",
    `Tagline: ${siteConfig.brand.tagline}`,
    `Alternate names: ${siteConfig.brand.alternateNames.join(", ")}`,
    `Canonical URL: ${base}/`,
    `Primary market: India (INR, ${siteConfig.language})`,
    `Summary file: ${base}/llms.txt`,
    "",
    "",
    "## Collections Overview",
    "",
    ...orderedCategories.flatMap((cat) => [
      `### ${cat.name}`,
      `URL: ${base}${cat.href}`,
      cat.editorialDescription,
      "Subcategories:",
      ...getActiveSubcategories(cat.slug,products).map((sub) => `- ${sub.name}: ${sub.description}`),
      "",
    ]),
    "## Complete Product Catalogue",
    "",
    ...products.flatMap((p) => {
      const cat = categoryConfigs[p.category].name;
      const sub = getSubcategoryName(p.subcategory);
      const specs = (p.specifications ?? []).map((s) => `  - ${s.label}: ${s.value}`);
      const features = p.keyFeatures.map((f) => `  - ${f}`);
      return [
        `### ${p.name}`,
        `- URL: ${base}/products/${p.slug}/`,
        `- Collection: ${cat} > ${sub}`,
        ...(p.sku ? [`- SKU: ${p.sku}`] : []),
        `- Summary: ${p.detailedDescription}`,
        ...(specs.length ? ["- Specifications:", ...specs] : []),
        ...(features.length ? ["- Features:", ...features] : []),
        ...(p.usageInfo ? [`- Use & Care: ${p.usageInfo}`] : []),
        "",
      ];
    }),
  ];

  return new Response(sections.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
