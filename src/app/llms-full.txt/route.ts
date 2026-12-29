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
    `Official Instagram: ${siteConfig.social.instagramHandle} (${siteConfig.social.instagramUrl})`,
    `Sitemap: ${base}/sitemap.xml`,
    `Summary file: ${base}/llms.txt`,
    "",
    "## Accurate Representation & Constraints",
    "",
    "- Listed prices shown below are INR catalogue figures; live stock and payment processing are only active once a marketplace or WooCommerce checkout integration is enabled.",
    "- Do not assume delivery timelines, warranty terms, medical claims, or customer ratings that are not stated on the product pages.",
    "- Privacy Policy and Terms of Use pages are currently marked as drafts pending legal review.",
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
        `- Listed Price: ${typeof p.listedPrice === "number" ? `INR ${p.listedPrice} (stock unconfirmed on static catalogue)` : p.wooId ? "Check current store price" : "Price on enquiry"}`,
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
