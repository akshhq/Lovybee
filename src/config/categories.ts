import type { CategoryConfig, PrimaryCategorySlug } from "../types/catalog";

export const categoryConfigs: Record<PrimaryCategorySlug, CategoryConfig> = {
  "3d-creations": {
    slug: "3d-creations",
    name: "3D Creations",
    theme: "3d",
    eyebrow: "For your space",
    headline: "Lamps, desk stands, and wall pieces printed in small batches.",
    shortDescription:
      "Translucent table lamps, PS5 controller stands, silhouette wall clocks, and creator mic mounts.",
    editorialDescription:
      "Pleated translucent lampshades that soften warm LED bulbs, vertical PS5 stands sized for real desks, and low-poly sculpted accessories.",
    coverImage: "/images/products/3d-creations/lamps-lighting/botanical-leaf-lamp-02.webp",
    coverAlt: "Lovy Bee Botanical Leaf translucent 3D-printed table lamp on wood desk",
    href: "/3d-creations/",
    highlights: [
      {
        title: "Ribbed Light Diffusion",
        detail: "Translucent botanical, alpine ridge, and spiral shades cast even ambient light.",
      },
      {
        title: "Tidy Desk Footprints",
        detail: "Controller cradles and wall clocks shaped to fit beside monitors and consoles.",
      },
      {
        title: "Matte & Textured Finishes",
        detail: "Visible surface texture on matte black gaming stands and translucent shades alike.",
      },
    ],
    subcategories: [
      {
        slug: "lamps-lighting",
        name: "Lamps & Lighting",
        category: "3d-creations",
        description: "Translucent table lamps in botanical, mountain, and spiral silhouettes.",
      },
      {
        slug: "gaming-accessories",
        name: "Gaming Accessories",
        category: "3d-creations",
        description: "PS5 and PlayStation controller desk stands.",
      },
      {
        slug: "home-decor",
        name: "Home Décor",
        category: "3d-creations",
        description: "3D-printed wall clocks for studios and garages.",
      },
      {
        slug: "functional-accessories",
        name: "Functional Accessories",
        category: "3d-creations",
        description: "Wireless mini mic flags and clip-on hookah hose holders.",
      },
    ],
  },
  "beauty-lifestyle": {
    slug: "beauty-lifestyle",
    name: "Beauty & Lifestyle",
    theme: "beauty",
    eyebrow: "For you",
    headline: "Spot patches and clip-on carry pieces for bags, keys, and pockets.",
    shortDescription:
      "36-count hydrocolloid acne patches, PETG lip balm & eyeliner keychains, and mini storage jars.",
    editorialDescription:
      "Hydrocolloid star, heart, and clear spot covers paired with twist-lock PETG keychains and embossed mini stash containers.",
    coverImage: "/images/products/beauty-lifestyle/acne-patches/acne-patches-invisible-in-hand.webp",
    coverAlt: "Lovy Bee Invisible Hydrocolloid Acne Patches pouch held in hand",
    href: "/beauty-lifestyle/",
    highlights: [
      {
        title: "Two Sizes Per Pack",
        detail: "Every acne patch box pairs 10 mm and 12 mm hydrocolloid spot covers (36 total).",
      },
      {
        title: "Twist-Lock PETG Holders",
        detail: "Keep your lip balm or eyeliner clipped cleanly to bags, pouches, or keys.",
      },
      {
        title: "Screw-Top Mini Jars",
        detail: "Pocket-sized embossed containers with metal clasps for rings, pins, or tablets.",
      },
    ],
    subcategories: [
      {
        slug: "acne-patches",
        name: "Acne & Pimple Patches",
        category: "beauty-lifestyle",
        description: "36-patch hydrocolloid packs in Star & Heart or Invisible Circle shapes.",
      },
      {
        slug: "lip-balm-eyeliner-holders",
        name: "Lip Balm & Eyeliner Holders",
        category: "beauty-lifestyle",
        description: "PETG keychain tubes with twist-to-open caps and charms.",
      },
      {
        slug: "keychains",
        name: "Keychains",
        category: "beauty-lifestyle",
        description: "Embossed screw-top mini storage keychains in Lavender, Red, and Pink.",
      },
    ],
  },
};

export const orderedCategories: CategoryConfig[] = [
  categoryConfigs["beauty-lifestyle"],
  categoryConfigs["3d-creations"],
];
