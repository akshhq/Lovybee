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
  "lip-balm-eyeliner-holders": "Holders",
  keychains: "Keychains",
};

export const categoryConfigs: Record<PrimaryCategorySlug, CategoryConfig> = {
  "3d-creations": {
    slug: "3d-creations",
    name: "3D Creations",
    theme: "3d",
    eyebrow: "Shelf 01",
    headline: "Lamps, controller stands and desk pieces.",
    shortDescription:
      "3D-printed table lamps, PlayStation controller stands, a wall clock and a few small tools.",
    editorialDescription:
      "Three table lamps with relief or ribbed shades that show their pattern when lit, three controller stands, a motorsport wall clock, a mic flag for creators and a clip for a hookah hose.",
    coverImage: "/images/products/3d-creations/lamps-lighting/mountain-peak-lamp-02.webp",
    coverAlt: "Mountain Peak lamp glowing on a wooden table",
    href: "/3d-creations/",
    subcategories: [
      {
        slug: "lamps-lighting",
        name: "Lamps & Lighting",
        category: "3d-creations",
        description: "Translucent table lamps with leaf, mountain and spiral textures.",
      },
      {
        slug: "gaming-accessories",
        name: "Gaming Accessories",
        category: "3d-creations",
        description: "Desk stands for PS5 and other PlayStation controllers.",
      },
      {
        slug: "home-decor",
        name: "Home Décor",
        category: "3d-creations",
        description: "A motorsport silhouette wall clock.",
      },
      {
        slug: "functional-accessories",
        name: "Functional Accessories",
        category: "3d-creations",
        description: "A mic flag for creators and a hose clip for hookahs.",
      },
    ],
  },
  "beauty-lifestyle": {
    slug: "beauty-lifestyle",
    name: "Beauty & Lifestyle",
    theme: "beauty",
    eyebrow: "Shelf 02",
    headline: "Acne patches, and small things for your bag.",
    shortDescription:
      "Hydrocolloid acne patches, plus keychain holders for lip balm, eyeliner and small items.",
    editorialDescription:
      "Two acne patch packs with 36 patches each in 10 mm and 12 mm sizes, twist-lock keychain tubes for lip balm or eyeliner, and mini screw-top jars that clip onto a bag.",
    coverImage:
      "/images/products/beauty-lifestyle/mini-storage-keychains/butterfly-mini-storage-keychain-lavender.webp",
    coverAlt: "Lavender butterfly mini storage jar keychain with its lid open",
    href: "/beauty-lifestyle/",
    subcategories: [
      {
        slug: "acne-patches",
        name: "Acne & Pimple Patches",
        category: "beauty-lifestyle",
        description: "36-patch packs: Star & Heart, or Invisible Circle.",
      },
      {
        slug: "lip-balm-eyeliner-holders",
        name: "Lip Balm & Eyeliner Holders",
        category: "beauty-lifestyle",
        description: "Twist-lock PETG tubes on a keychain.",
      },
      {
        slug: "keychains",
        name: "Keychains",
        category: "beauty-lifestyle",
        description: "Embossed screw-top mini jars in Lavender, Hot Pink & Crimson Red.",
      },
    ],
  },
};

export const orderedCategories: CategoryConfig[] = [
  categoryConfigs["3d-creations"],
  categoryConfigs["beauty-lifestyle"],
];
