import type { CategoryConfig, PrimaryCategorySlug } from "../types/catalog";

export const categoryConfigs: Record<PrimaryCategorySlug, CategoryConfig> = {
  "3d-creations": {
    slug: "3d-creations",
    name: "3D Creations",
    theme: "3d",
    eyebrow: "Architectural Craft & Utility",
    headline: "Sculptural light, desk character & tactile utility.",
    shortDescription:
      "Explore uniquely designed 3D-printed products, home décor, creative accessories, lighting and functional everyday objects.",
    editorialDescription:
      "From translucent ribbed table lamps that cast warm architectural shadows to precision-printed gaming stands and creator accessories, each piece is designed for texture, poise, and everyday usefulness.",
    coverImage: "/images/products/3d-creations/lamps-lighting/botanical-leaf-lamp-02.webp",
    coverAlt: "Lovy Bee Botanical Leaf translucent 3D-printed table lamp on warm wood surface",
    href: "/3d-creations/",
    highlights: [
      {
        title: "Tactile Layer Craft",
        detail: "Organic ribs, faceted silhouettes, and matte finishes that embrace 3D-printed texture.",
      },
      {
        title: "Warm Ambient Light",
        detail: "Translucent shades engineered to soften and diffuse glow across living spaces.",
      },
      {
        title: "Built for Desks & Consoles",
        detail: "Purpose-shaped stands, wall décor, and creator accessories sized for daily setups.",
      },
    ],
    subcategories: [
      {
        slug: "lamps-lighting",
        name: "Lamps & Lighting",
        category: "3d-creations",
        description: "Sculptural translucent and warm ambient 3D-printed table lamps.",
      },
      {
        slug: "gaming-accessories",
        name: "Gaming Accessories",
        category: "3d-creations",
        description: "Dedicated PS5 and PlayStation controller desk stands.",
      },
      {
        slug: "home-decor",
        name: "Home Décor",
        category: "3d-creations",
        description: "Statement wall clocks and modern room accents.",
      },
      {
        slug: "functional-accessories",
        name: "Functional Accessories",
        category: "3d-creations",
        description: "Creator mic flags, clips, and practical custom prints.",
      },
    ],
  },
  "beauty-lifestyle": {
    slug: "beauty-lifestyle",
    name: "Beauty & Lifestyle",
    theme: "beauty",
    eyebrow: "Skin Care & Carry Essentials",
    headline: "Playful care & beauty staples made to travel with you.",
    shortDescription:
      "Discover charming beauty accessories, cosmetic essentials and thoughtfully designed everyday products.",
    editorialDescription:
      "Gentle hydrocolloid spot care paired with clever carry-along keychain holders and mini keepsake jars—designed to keep your routine effortless, expressive, and always within reach.",
    coverImage: "/images/products/beauty-lifestyle/acne-patches/acne-patches-star-heart-lifestyle.webp",
    coverAlt: "Lovy Bee Star and Heart Hydrocolloid Acne Patches",
    href: "/beauty-lifestyle/",
    highlights: [
      {
        title: "Gentle Hydrocolloid Care",
        detail: "36-patch packs in dual 10mm and 12mm sizes for clean, targeted spot protection.",
      },
      {
        title: "Carry Beauty Everywhere",
        detail: "Durable PETG lip balm, eyeliner, and mini storage keychains with twist-lock lids.",
      },
      {
        title: "Gift-Ready Charm",
        detail: "Expressive shapes, pastel hues, and signature Lovy Bee heart and butterfly motifs.",
      },
    ],
    subcategories: [
      {
        slug: "acne-patches",
        name: "Acne & Pimple Patches",
        category: "beauty-lifestyle",
        description: "Hydrocolloid spot covers in fun Star & Heart and Invisible Circle editions.",
      },
      {
        slug: "lip-balm-eyeliner-holders",
        name: "Lip Balm & Eyeliner Holders",
        category: "beauty-lifestyle",
        description: "Twist-lock PETG keychain sleeves for lip balms and eyeliners.",
      },
      {
        slug: "keychains",
        name: "Keychains",
        category: "beauty-lifestyle",
        description: "Embossed mini storage container keychains for tiny daily essentials.",
      },
    ],
  },
};

export const orderedCategories: CategoryConfig[] = [
  categoryConfigs["3d-creations"],
  categoryConfigs["beauty-lifestyle"],
];
