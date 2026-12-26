import type { CategoryConfig, PrimaryCategorySlug, SubcategorySlug } from "../types/catalog";

export function collectionHref(category: PrimaryCategorySlug, type?: SubcategorySlug) {
  return `/${category}/collection/${type ? `?subcategory=${type}` : ""}`;
}

export const collectionLabels: Record<SubcategorySlug, string> = {
  "lamps-lighting": "Lamps",
  "gaming-accessories": "Gaming Accessories",
  "home-decor": "Home Décor",
  "functional-accessories": "Functional Accessories",
  "acne-patches": "Skincare",
  "korean-nails": "Korean Nails",
  "lip-balm-eyeliner-holders": "Holders",
  keychains: "Keychains",
};

export const categoryConfigs: Record<PrimaryCategorySlug, CategoryConfig> = {
  "lifestyle": {
    slug: "lifestyle",
    name: "Lifestyle",
    theme: "3d",
    eyebrow: "Collection",
    headline: "Thoughtful pieces for everyday living.",
    shortDescription:
      "3D-printed lamps, controller stands, decorative pieces, creator accessories and everyday keychains.",
    editorialDescription:
      "Explore sculptural lighting, gaming and desk accessories, home decor, creator tools and mini storage keychains.",
    coverImage: "/images/products/3d-creations/lamps-lighting/mountain-peak-lamp-02.webp",
    coverAlt: "Mountain Peak lamp glowing on a wooden table",
    href: "/lifestyle/",
    subcategories: [
      {
        slug: "lamps-lighting",
        name: "Lamps & Lighting",
        category: "lifestyle",
        description: "Translucent table lamps with leaf, mountain and spiral textures.",
      },
      {
        slug: "gaming-accessories",
        name: "Gaming Accessories",
        category: "lifestyle",
        description: "Desk stands for PS5 and other PlayStation controllers.",
      },
      {
        slug: "home-decor",
        name: "Home Décor",
        category: "lifestyle",
        description: "A motorsport silhouette wall clock.",
      },
      {
        slug: "functional-accessories",
        name: "Functional Accessories",
        category: "lifestyle",
        description: "A mic flag for creators and a hose clip for hookahs.",
      },
      {
        slug: "keychains",
        name: "Keychains",
        category: "lifestyle",
        description: "Embossed screw-top mini jars in Lavender, Hot Pink & Crimson Red.",
      },
    ],
  },
  "skin-care-beauty": {
    slug: "skin-care-beauty",
    name: "Skin care & Beauty",
    theme: "beauty",
    eyebrow: "Collection",
    headline: "Everyday skincare and beauty essentials.",
    shortDescription:
      "Hydrocolloid acne patches and dedicated beauty accessories, including lip balm and eyeliner holders.",
    editorialDescription:
      "Discover hydrocolloid spot covers in invisible circle and star-and-heart shapes, plus convenient holders for lip balm and eyeliner.",
    coverImage:
      "/images/products/beauty-lifestyle/acne-patches/acne-patches-invisible-box.webp",
    coverAlt: "Lovy Bee Invisible Circle Acne Patches box",
    href: "/skin-care-beauty/",
    subcategories: [
      {
        slug: "acne-patches",
        name: "Acne & Pimple Patches",
        category: "skin-care-beauty",
        description: "36-patch packs: Star & Heart, or Invisible Circle.",
      },
      {
        slug: "korean-nails",
        name: "Korean Nails",
        category: "skin-care-beauty",
        description: "Decorative nail designs.",
      },
      {
        slug: "lip-balm-eyeliner-holders",
        name: "Lip Balm & Eyeliner Holders",
        category: "skin-care-beauty",
        description: "Twist-lock PETG tubes on a keychain.",
      },
    ],
  },
};

export const orderedCategories: CategoryConfig[] = [
  categoryConfigs["skin-care-beauty"],
  categoryConfigs["lifestyle"],
];

/** Translate pre-rename catalogue links without changing product or variant IDs. */
export function resolveCategoryFilter(value: string | null, type: string | null): PrimaryCategorySlug | "all" {
  if (value === "lifestyle" || value === "3d-creations") return "lifestyle";
  if (value === "skin-care-beauty") return "skin-care-beauty";
  if (value === "beauty-lifestyle") return type === "keychains" ? "lifestyle" : type ? "skin-care-beauty" : "all";
  return "all";
}
