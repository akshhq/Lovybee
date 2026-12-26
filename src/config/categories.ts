import type { CategoryConfig, PrimaryCategorySlug, SubcategorySlug } from "../types/catalog";

export function collectionHref(category: PrimaryCategorySlug, type?: SubcategorySlug) {
  return `/${category}/collection/${type ? `?subcategory=${type}` : ""}`;
}

export const collectionLabels: Record<SubcategorySlug, string> = {
  "lamps-lighting": "Lamps",
  "gaming-accessories": "Gaming Accessories",
  "home-decor": "Home Décor",
  "functional-accessories": "Functional Accessories",
  "acne-patches": "Acne Patches",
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
      "3D-printed lamps, controller stands, dashboard idols and motorsport decor.",
    editorialDescription:
      "Explore sculptural lighting, gaming and desk accessories, dashboard idols and motorsport decor.",
    coverImage: "/images/catalogue/lamp-blue-01.webp",
    coverAlt: "Blue Spiral Vase 3D Lamp",
    href: "/lifestyle/",
    subcategories: [
      {
        slug: "lamps-lighting",
        name: "Lamps & Lighting",
        category: "lifestyle",
        description: "Spiral vase lamps in blue, white and transparent finishes.",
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
        description: "Dashboard idols, a racing stand and a silhouette clock.",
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
      "Acne patches and Korean nail designs.",
    editorialDescription:
      "Explore pimple patches and decorative nails in pastel, chocolate and butterfly designs.",
    coverImage:
      "/images/catalogue/lbppph-01.webp",
    coverAlt: "Heart and star acne patches",
    href: "/skin-care-beauty/",
    subcategories: [
      {
        slug: "acne-patches",
        name: "Acne & Pimple Patches",
        category: "skin-care-beauty",
        description: "Pimple patches in pink packaging.",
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
