export type PrimaryCategorySlug = "lifestyle" | "skin-care-beauty";

export type ThemeVariant = "brand" | "3d" | "beauty";

export type SubcategorySlug =
  | "lamps-lighting"
  | "gaming-accessories"
  | "home-decor"
  | "functional-accessories"
  | "acne-patches"
  | "korean-nails"
  | "lip-balm-eyeliner-holders"
  | "keychains";

export interface ProductImage {
  src: string;
  alt: string;
  label?: string;
}

export interface ProductVariant {
  id: string;
  name: string;
  swatchHex?: string;
  imageIndex?: number;
  amazonUrl?: string;
  flipkartUrl?: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: PrimaryCategorySlug;
  subcategory: SubcategorySlug;
  shortDescription: string;
  detailedDescription: string;
  featuredImage: ProductImage;
  images: ProductImage[];
  availableColours?: string[];
  variants?: ProductVariant[];
  keyFeatures: string[];
  specifications?: ProductSpec[];
  usageInfo?: string;
  optionalPrice?: string;
  badge?: string;
  amazonUrl?: string;
  flipkartUrl?: string;
  featured: boolean;
  visible: boolean;
  dateAdded: string;
  lastUpdated: string;
  keywords?: string[];
  wooId?: number;
  wooSlug?: string;
  sku?: string;
  optionLabel?: string;
  facets?: Record<string,string[]>;
}

export interface SubcategoryConfig {
  slug: SubcategorySlug;
  name: string;
  category: PrimaryCategorySlug;
  description: string;
}

export interface CategoryConfig {
  slug: PrimaryCategorySlug;
  name: string;
  theme: ThemeVariant;
  eyebrow: string;
  headline: string;
  shortDescription: string;
  editorialDescription: string;
  coverImage: string;
  coverAlt: string;
  href: string;
  subcategories: SubcategoryConfig[];
}

export type SortOption = "featured" | "newest" | "name-asc" | "name-desc";
