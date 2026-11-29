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
  category?: PrimaryCategorySlug | "all"
): SubcategoryConfig[] {
  const visible = getVisibleProducts();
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

export function filterProducts(params: CatalogFilterParams): Product[] {
  const { query = "", category = "all", subcategory = "all", sort = "featured" } = params;
  const normalizedQuery = query.trim().toLowerCase();

  const filtered = getVisibleProducts().filter((product) => {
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
        product.shortDescription,
        product.detailedDescription,
        catName,
        subName,
        ...(product.keywords ?? []),
        ...(product.availableColours ?? []),
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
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
