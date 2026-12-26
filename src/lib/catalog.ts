import { categoryConfigs, orderedCategories } from "../config/categories";
import { products } from "../data/products";
import type {
  CategoryConfig,
  PrimaryCategorySlug,
  Product,
  SortOption,
  SubcategoryConfig,
  SubcategorySlug,
} from "../types/catalog";

export function normalizeSearch(value: string) {
  return value.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").replace(/\bplay\s+station\b/g,"playstation").replace(/\bplaystation\s*(?:5|five)\b/g,"ps5").replace(/\bp\s*s\s*5\b/g,"ps5").replace(/\bp\s+s\b/g,"ps").trim().replace(/\s+/g," ");
}
export function productHref(product: Product, option?: string) {
  const query = new URLSearchParams();
  if (product.wooId) query.set("id",String(product.wooId));
  if (option) query.set("variant",option);
  return (product.wooId ? "/product/" : "/products/"+product.slug+"/") + (query.size ? "?"+query.toString() : "");
}

export interface CatalogFilterParams {
  query?: string;
  category?: PrimaryCategorySlug | "all";
  subcategory?: SubcategorySlug | "all";
  sort?: SortOption;
}

export function getVisibleProducts(): Product[] {
  return products.filter((product) => product.visible);
}

export function getFeaturedProducts(limit?: number): Product[] {
  const featured = getVisibleProducts().filter((product) => product.featured);
  return typeof limit === "number" ? featured.slice(0, limit) : featured;
}

export function getProductBySlug(slug: string): Product | undefined {
  return getVisibleProducts().find((product) => product.slug === slug);
}

export function getCategoryConfig(slug: PrimaryCategorySlug): CategoryConfig {
  return categoryConfigs[slug];
}

export function getActiveSubcategories(
  category?: PrimaryCategorySlug | "all",
  visible = getVisibleProducts(),
): SubcategoryConfig[] {
  const activeSlugs = new Set(visible.map((p) => p.subcategory));

  const sourceCategories =
    category && category !== "all" ? [categoryConfigs[category]] : orderedCategories;

  return sourceCategories.flatMap((cat) =>
    cat.subcategories.filter((sub) => activeSlugs.has(sub.slug))
  );
}

export function getSubcategoryName(slug: SubcategorySlug): string {
  for (const cat of orderedCategories) {
    const found = cat.subcategories.find((s) => s.slug === slug);
    if (found) return found.name;
  }
  return slug;
}

export function filterProducts(params: CatalogFilterParams, items = getVisibleProducts()): Product[] {
  const { query = "", category = "all", subcategory = "all", sort = "featured" } = params;
  const normalizedQuery = normalizeSearch(query);

  const filtered = items.filter((product) => {
    if (category !== "all" && product.category !== category) {
      return false;
    }
    if (subcategory !== "all" && product.subcategory !== subcategory) {
      return false;
    }
    if (normalizedQuery) {
      const subName = getSubcategoryName(product.subcategory).toLowerCase();
      const catName = categoryConfigs[product.category].name.toLowerCase();
      const haystack = [
        product.name,
        product.sku ?? "",
        product.shortDescription,
        product.detailedDescription,
        catName,
        subName,
        ...(product.keywords ?? []),
        ...(product.availableColours ?? []),
      ]
        .map(normalizeSearch).join(" ");
      // Match full tokens, not arbitrary substrings (PS must not match lips).
      const words = new Set(haystack.split(" "));
      if(words.has("ps5")){words.add("ps");words.add("playstation");}
      if(words.has("playstation"))words.add("ps");
      if (!normalizedQuery.split(" ").every(word => words.has(word))) {
        return false;
      }
    }
    return true;
  });

  return sortProducts(filtered, sort);
}

export function sortProducts(items: Product[], sort: SortOption): Product[] {
  const copy = [...items];
  switch (sort) {
    case "name-asc":
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    case "name-desc":
      return copy.sort((a, b) => b.name.localeCompare(a.name));
    case "newest":
      return copy.sort((a, b) => b.dateAdded.localeCompare(a.dateAdded));
    case "featured":
    default:
      return copy.sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return b.dateAdded.localeCompare(a.dateAdded);
      });
  }
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const visible = getVisibleProducts().filter((item) => item.id !== product.id);
  const sameSubcategory = visible.filter((item) => item.subcategory === product.subcategory);
  const sameCategory = visible.filter(
    (item) => item.category === product.category && item.subcategory !== product.subcategory
  );
  return [...sameSubcategory, ...sameCategory].slice(0, limit);
}

export function hasMarketplaceUrl(product: Product): {
  amazon: boolean;
  flipkart: boolean;
  any: boolean;
} {
  const hasAmazon =
    Boolean(product.amazonUrl) ||
    Boolean(product.variants?.some((v) => Boolean(v.amazonUrl)));
  const hasFlipkart =
    Boolean(product.flipkartUrl) ||
    Boolean(product.variants?.some((v) => Boolean(v.flipkartUrl)));
  return {
    amazon: hasAmazon,
    flipkart: hasFlipkart,
    any: hasAmazon || hasFlipkart,
  };
}

export function countByCategory(category: PrimaryCategorySlug): number {
  return getVisibleProducts().filter((p) => p.category === category).length;
}

export function countBySubcategory(subcategory: SubcategorySlug): number {
  return getVisibleProducts().filter((p) => p.subcategory === subcategory).length;
}

/** Colour names to show for a product, from variants first and then availableColours. */
export function getColourNames(product: Product): string[] {
  if (product.variants && product.variants.length > 0) {
    return product.variants.map((v) => v.name);
  }
  return product.availableColours ?? [];
}

/** One short line of fact for lists: colours, or the pack size for patches. */
export function getProductMeta(product: Product): string {
  const colours = getColourNames(product);
  if (colours.length > 0) return colours.join(" · ");
  return product.specifications?.find((spec) => spec.label === "Patch Count")?.value ?? "";
}

export interface TypeCount {
  slug: SubcategorySlug;
  name: string;
  category: PrimaryCategorySlug;
  count: number;
}

export interface SwatchGroup {
  product: Product;
  swatches: { name: string; hex: string }[];
}

/** Numbers shown on the home page, all derived from the catalogue. */
export function getCatalogStats() {
  const visible = getVisibleProducts();
  const typeCounts: TypeCount[] = orderedCategories
    .flatMap((cat) =>
      cat.subcategories.map((sub) => ({
        slug: sub.slug,
        name: sub.name,
        category: cat.slug,
        count: visible.filter((p) => p.subcategory === sub.slug).length,
      }))
    )
    .filter((t) => t.count > 0);

  return {
    pieces: visible.length,
    shelves: orderedCategories.length,
    types: typeCounts.length,
    colourOptions: visible.reduce((n, p) => n + getColourNames(p).length, 0),
    typeCounts,
  };
}

/** Products whose colours have a real swatch value in the catalogue. */
export function getSwatchGroups(): SwatchGroup[] {
  return getVisibleProducts()
    .filter((p) => p.variants?.some((v) => v.swatchHex))
    .map((product) => ({
      product,
      swatches: (product.variants ?? [])
        .filter((v) => v.swatchHex)
        .map((v) => ({ name: v.name, hex: v.swatchHex as string })),
    }));
}

// Curated subset of Home Décor. Preserve category identity and existing deep links.
export function isDashboardIdol(product:Product) {
  return product.subcategory==="home-decor" && !!product.sku &&
    ["LBSEATHNMN","LB3DHNMN","LBNKB","LBKTH"].includes(product.sku);
}
