import type { Product } from "../types/catalog";

/**
 * Centralized Lovy Bee product catalogue.
 * To add, update, or hide a product: edit this array and rebuild (`npm run build`).
 * Keep amazonUrl / flipkartUrl empty until the exact product listing URL is live.
 * Badges: use only facts ("3 Colours", "36 Patches", "New"), not claims like "Bestseller".
 */
export const products: Product[] = [
  {
    id: "lb-3d-001",
    name: "Botanical Leaf Translucent Table Lamp",
    slug: "botanical-leaf-translucent-table-lamp",
    category: "3d-creations",
    subcategory: "lamps-lighting",
    shortDescription:
      "Table lamp with a flared, translucent shade embossed with leaf veining, on a textured olive-green base.",
    detailedDescription:
      "A flared, pleated shade with raised leaf veining sits on a carved olive-green base. The shade is translucent, so the leaf pattern shows when the bulb is on. It fits on a bedside table, a shelf or a desk.",
    featuredImage: {
      src: "/images/products/3d-creations/lamps-lighting/botanical-leaf-lamp-02.webp",
      alt: "Botanical Leaf Translucent Table Lamp glowing warmly on a wooden table",
    },
    images: [
      {
        src: "/images/products/3d-creations/lamps-lighting/botanical-leaf-lamp-02.webp",
        alt: "Botanical Leaf Translucent Table Lamp angled view with greenery",
        label: "Warm Glow Angle",
      },
      {
        src: "/images/products/3d-creations/lamps-lighting/botanical-leaf-lamp-01.webp",
        alt: "Botanical Leaf Translucent Table Lamp straight front view",
        label: "Front Profile",
      },
      {
        src: "/images/products/3d-creations/lamps-lighting/botanical-leaf-lamp-03.webp",
        alt: "Botanical Leaf Translucent Table Lamp styled beside candles and plants",
        label: "Desk Styling",
      },
    ],
    keyFeatures: [
      "Flared, pleated shade with embossed leaf relief",
      "Translucent shade that diffuses the light",
      "Carved, textured olive-green base",
      "Fits a nightstand, shelf or desk",
    ],
    usageInfo: "Place on a flat indoor surface away from moisture; pair with a low-heat warm LED bulb.",
    featured: true,
    visible: true,
    dateAdded: "2026-11-01",
    lastUpdated: "2026-11-29",
    keywords: ["lamp", "table lamp", "botanical", "leaf", "ambient lighting", "3d printed"],
  },
  {
    id: "lb-3d-002",
    name: "Mountain Peak Ambient Lamp",
    slug: "mountain-peak-ambient-lamp",
    category: "3d-creations",
    subcategory: "lamps-lighting",
    shortDescription:
      "Table lamp shaped like a ridge of mountain peaks, striated so the light varies across each peak.",
    detailedDescription:
      "Inspired by Himalayan ridges. The vertical striations are thicker in some places and thinner in others, so brightness changes across each peak when the lamp is lit. It stands on a round base.",
    featuredImage: {
      src: "/images/products/3d-creations/lamps-lighting/mountain-peak-lamp-02.webp",
      alt: "Mountain Peak Ambient Lamp glowing in warm sunset tones on a wooden table",
    },
    images: [
      {
        src: "/images/products/3d-creations/lamps-lighting/mountain-peak-lamp-02.webp",
        alt: "Mountain Peak Ambient Lamp warm interior styling",
        label: "Warm Ambience",
      },
      {
        src: "/images/products/3d-creations/lamps-lighting/mountain-peak-lamp-01.webp",
        alt: "Mountain Peak Ambient Lamp close-up on marble-tone base",
        label: "Ridge Detail",
      },
    ],
    keyFeatures: [
      "Multi-peak ridge shape with vertical striations",
      "Brightness varies across the ridges when lit",
      "Compact round base for shelves and side tables",
    ],
    usageInfo: "Works as an evening lamp in a bedroom, a living room or on a desk.",
    featured: true,
    visible: true,
    dateAdded: "2026-11-02",
    lastUpdated: "2026-11-29",
    keywords: ["mountain lamp", "night light", "ambient", "sculpture", "decor"],
  },
  {
    id: "lb-3d-003",
    name: "Spiral Swirl 3D-Printed Lamp",
    slug: "spiral-swirl-3d-printed-lamp",
    category: "3d-creations",
    subcategory: "lamps-lighting",
    shortDescription:
      "Ribbed spiral table lamp in Translucent, Blue or White.",
    detailedDescription:
      "Fine helical ribs wrap around a softly curved body. Translucent gives a warm glow, Blue adds a colour accent, and White is a matte finish that looks clean in daylight.",
    featuredImage: {
      src: "/images/products/3d-creations/lamps-lighting/spiral-swirl-lamp-01.webp",
      alt: "Spiral Swirl 3D-Printed Lamp illuminated on a wooden base",
    },
    images: [
      {
        src: "/images/products/3d-creations/lamps-lighting/spiral-swirl-lamp-01.webp",
        alt: "Spiral Swirl 3D-Printed Lamp single studio view",
        label: "Lit Profile",
      },
      {
        src: "/images/products/3d-creations/lamps-lighting/spiral-swirl-lamp-variants.webp",
        alt: "Spiral Swirl 3D-Printed Lamp shown in Translucent, Blue, and White",
        label: "Colour Variants",
      },
    ],
    availableColours: ["Translucent", "Blue", "White"],
    variants: [
      {
        id: "spiral-translucent",
        name: "Translucent",
        swatchHex: "#F5DEB3",
        imageIndex: 0,
      },
      {
        id: "spiral-blue",
        name: "Blue",
        swatchHex: "#1D4ED8",
        imageIndex: 1,
      },
      {
        id: "spiral-white",
        name: "White",
        swatchHex: "#F5F5F4",
        imageIndex: 1,
      },
    ],
    keyFeatures: [
      "Helical ribbed body that diffuses the light",
      "Three colours: Translucent, Blue and White",
      "Small enough for a bedside table or a shelf",
    ],
    badge: "3 Colours",
    featured: true,
    visible: true,
    dateAdded: "2026-11-03",
    lastUpdated: "2026-11-29",
    keywords: ["spiral lamp", "swirl lamp", "translucent", "blue", "white", "gifting"],
  },
  {
    id: "lb-3d-004",
    name: "PS5 Dual Controller Stand",
    slug: "ps5-dual-controller-stand",
    category: "3d-creations",
    subcategory: "gaming-accessories",
    shortDescription:
      "Two-tier desk stand that holds two PS5 controllers upright, in black and white.",
    detailedDescription:
      "Holds two DualSense controllers in a vertical stack so they stay off the desk. White inner plates sit inside a textured black frame, with small PS5 and PlayStation symbols. The flat base works on a desk, a TV unit or a shelf.",
    featuredImage: {
      src: "/images/products/3d-creations/gaming-accessories/ps5-dual-controller-stand-controllers-studio.webp",
      alt: "PS5 Dual Controller Stand holding two PlayStation controllers",
    },
    images: [
      {
        src: "/images/products/3d-creations/gaming-accessories/ps5-dual-controller-stand-controllers-studio.webp",
        alt: "PS5 Dual Controller Stand holding two controllers on white background",
        label: "Dual Docked View",
      },
      {
        src: "/images/products/3d-creations/gaming-accessories/ps5-dual-controller-stand-studio.webp",
        alt: "PS5 Dual Controller Stand empty clean studio cutout",
        label: "Stand Profile",
      },
      {
        src: "/images/products/3d-creations/gaming-accessories/ps5-dual-controller-stand-controllers-desk.webp",
        alt: "PS5 Dual Controller Stand with two controllers on wood gaming desk",
        label: "Desk Setup",
      },
      {
        src: "/images/products/3d-creations/gaming-accessories/ps5-dual-controller-stand-angled.webp",
        alt: "PS5 Dual Controller Stand angled side view showing PS5 lettering",
        label: "Side Detail",
      },
      {
        src: "/images/products/3d-creations/gaming-accessories/ps5-dual-controller-stand-empty.webp",
        alt: "PS5 Dual Controller Stand straight side view on wood desk",
        label: "Cradle Geometry",
      },
    ],
    availableColours: ["Black & White"],
    keyFeatures: [
      "Vertical stack holds two controllers",
      "Textured black frame with white inlay panels",
      "Flat base for desks, TV units and shelves",
    ],
    featured: true,
    visible: true,
    dateAdded: "2026-11-04",
    lastUpdated: "2026-11-29",
    keywords: ["ps5", "controller stand", "dual controller", "gaming setup", "holder"],
  },
  {
    id: "lb-3d-005",
    name: "PlayStation Symbols Controller Stand",
    slug: "playstation-symbols-controller-stand",
    category: "3d-creations",
    subcategory: "gaming-accessories",
    shortDescription:
      "Matte black controller stand built from the Square, Triangle, Cross and Circle shapes.",
    detailedDescription:
      "Four geometric blocks (Square, Triangle, Cross and Circle) stack into one pedestal. A contoured tray on top holds a controller upright, just below your monitor.",
    featuredImage: {
      src: "/images/products/3d-creations/gaming-accessories/playstation-icons-controller-stand-controller.webp",
      alt: "PlayStation Symbols Controller Stand holding a black DualSense controller on a wood desk",
    },
    images: [
      {
        src: "/images/products/3d-creations/gaming-accessories/playstation-icons-controller-stand-controller.webp",
        alt: "PlayStation Symbols Controller Stand with controller resting on top",
        label: "With Controller",
      },
      {
        src: "/images/products/3d-creations/gaming-accessories/playstation-icons-controller-stand-empty.webp",
        alt: "PlayStation Symbols Controller Stand empty front angle",
        label: "Sculpted Base",
      },
    ],
    availableColours: ["Matte Black"],
    keyFeatures: [
      "Stacked blocks using the four PlayStation symbols",
      "Contoured top tray holds the controller upright",
      "Matte, textured finish",
    ],
    featured: false,
    visible: true,
    dateAdded: "2026-11-05",
    lastUpdated: "2026-11-29",
    keywords: ["playstation", "symbols", "controller holder", "gaming", "desk stand"],
  },
  {
    id: "lb-3d-006",
    name: "Matte Skull Controller Stand",
    slug: "matte-skull-controller-stand",
    category: "3d-creations",
    subcategory: "gaming-accessories",
    shortDescription:
      "Low-poly skull in matte black that holds a wireless controller upright.",
    detailedDescription:
      "An angular, low-poly skull on a wide round base. The controller rests in a cradle at the brow, upright next to your console or monitor.",
    featuredImage: {
      src: "/images/products/3d-creations/gaming-accessories/skull-controller-stand.webp",
      alt: "Matte black low-poly skull stand holding a PS5 controller",
    },
    images: [
      {
        src: "/images/products/3d-creations/gaming-accessories/skull-controller-stand.webp",
        alt: "Matte black low-poly skull stand holding a PS5 controller",
        label: "Desk Display",
      },
    ],
    availableColours: ["Matte Black"],
    keyFeatures: [
      "Faceted low-poly skull in matte black",
      "Wide round base for stability",
      "Fits standard wireless controllers",
    ],
    featured: false,
    visible: true,
    dateAdded: "2026-11-06",
    lastUpdated: "2026-11-29",
    keywords: ["skull", "controller stand", "gaming", "matte black", "desk decor"],
  },
  {
    id: "lb-3d-007",
    name: "Motorsport M-Series Silhouette Wall Clock",
    slug: "motorsport-m-series-wall-clock",
    category: "3d-creations",
    subcategory: "home-decor",
    shortDescription:
      "Round wall clock with a coupe front-end silhouette and a cut-out ///M emblem.",
    detailedDescription:
      "A black, textured clock face showing the front of a performance coupe in silhouette, with a recessed ///M cut-out and sweep hands. Made for car enthusiasts, garages and studio walls.",
    featuredImage: {
      src: "/images/products/3d-creations/home-decor/motorsport-wall-clock-01.webp",
      alt: "Motorsport M-Series Silhouette Wall Clock front view",
    },
    images: [
      {
        src: "/images/products/3d-creations/home-decor/motorsport-wall-clock-01.webp",
        alt: "Motorsport M-Series Silhouette Wall Clock evenly lit view",
        label: "Front View",
      },
      {
        src: "/images/products/3d-creations/home-decor/motorsport-wall-clock-02.webp",
        alt: "Motorsport M-Series Silhouette Wall Clock close texture view",
        label: "Surface Texture",
      },
    ],
    availableColours: ["Textured Black"],
    keyFeatures: [
      "Layered coupe front-end silhouette",
      "Textured matte face with recessed ///M lettering",
      "Suits a garage, a workspace or a bedroom",
    ],
    featured: false,
    visible: true,
    dateAdded: "2026-11-07",
    lastUpdated: "2026-11-29",
    keywords: ["wall clock", "car clock", "motorsport", "auto decor", "gift for him"],
  },
  {
    id: "lb-3d-008",
    name: "Creator Mini Mic Flag Cube",
    slug: "creator-mini-mic-flag-cube",
    category: "3d-creations",
    subcategory: "functional-accessories",
    shortDescription:
      "Square mic flag made to fit wireless clip-on mini mics, for interviews and reels.",
    detailedDescription:
      "A lightweight cube that fits around a compact clip-on wireless mic and sits on a handheld grip, so the mic reads on camera. Made for content creators, street interviewers and podcasters.",
    featuredImage: {
      src: "/images/products/3d-creations/functional-accessories/mini-mic-flag-cube-lifestyle.webp",
      alt: "Content creator using pink Lovy Bee Mini Mic Flag Cube during an outdoor interview",
    },
    images: [
      {
        src: "/images/products/3d-creations/functional-accessories/mini-mic-flag-cube-lifestyle.webp",
        alt: "Creator holding handheld mic fitted with pink Lovy Bee Mini Mic Flag Cube",
        label: "In Frame",
      },
      {
        src: "/images/products/3d-creations/functional-accessories/mini-mic-flag-cube-fit.webp",
        alt: "Close-up of Mini Mic Flag Cube internal slot holding a wireless mini mic",
        label: "Internal Fit",
      },
    ],
    keyFeatures: [
      "Internal channel shaped for compact wireless mini mics",
      "Lightweight and easy to hold for interviews and reels",
      "Friction fit keeps the mic in place",
    ],
    featured: true,
    visible: true,
    dateAdded: "2026-11-08",
    lastUpdated: "2026-11-29",
    keywords: ["mic flag", "mini mic", "reels", "content creator", "interview mic"],
  },
  {
    id: "lb-3d-009",
    name: "Hookah Hose Clip Holder",
    slug: "hookah-hose-clip-holder",
    category: "3d-creations",
    subcategory: "functional-accessories",
    shortDescription:
      "Snap-on clip that holds a hookah hose against the stem.",
    detailedDescription:
      "Clamps onto the hookah's central stem and locks with a red tab. Two C-shaped clips at the front hold the hose handle, so it is not left on the table.",
    featuredImage: {
      src: "/images/products/3d-creations/functional-accessories/hookah-hose-clip-holder.webp",
      alt: "Blue and red 3D-printed Hookah Hose Clip Holder mounted on a stainless stem",
    },
    images: [
      {
        src: "/images/products/3d-creations/functional-accessories/hookah-hose-clip-holder.webp",
        alt: "Three-angle view of Hookah Hose Clip Holder attached to hookah stem",
        label: "Mounted & Close-Up",
      },
    ],
    availableColours: ["Blue & Red"],
    keyFeatures: [
      "Two clips hold the hose handle",
      "Stem clamp with a red locking wedge",
      "Lightweight 3D-printed construction",
    ],
    featured: false,
    visible: true,
    dateAdded: "2026-11-09",
    lastUpdated: "2026-11-29",
    keywords: ["hookah", "shisha", "hose holder", "clip", "functional print"],
  },
  {
    id: "lb-bl-001",
    name: "Star & Heart Hydrocolloid Acne Patches (36 Patches)",
    slug: "star-heart-hydrocolloid-acne-patches",
    category: "beauty-lifestyle",
    subcategory: "acne-patches",
    shortDescription:
      "36 pink hydrocolloid patches: Stars (10 mm) and Hearts (12 mm).",
    detailedDescription:
      "Each pack has 36 hydrocolloid acne patches in two shapes: 10 mm Stars for smaller spots and 12 mm Hearts for larger ones. They absorb excess oil and impurities, and cover the spot so it is not touched or picked.",
    featuredImage: {
      src: "/images/products/beauty-lifestyle/acne-patches/acne-patches-star-heart-lifestyle.webp",
      alt: "Lovy Bee Star and Heart Acne Patches 36-pack with model wearing a pink star patch",
    },
    images: [
      {
        src: "/images/products/beauty-lifestyle/acne-patches/acne-patches-star-heart-lifestyle.webp",
        alt: "Lovy Bee Star and Heart Acne Patches lifestyle creative",
        label: "Overview",
      },
      {
        src: "/images/products/beauty-lifestyle/acne-patches/acne-patches-star-heart-benefits.webp",
        alt: "Star and Heart Acne Patches benefits: absorbs impurities, soothes skin, protects from dirt",
        label: "Key Benefits",
      },
      {
        src: "/images/products/beauty-lifestyle/acne-patches/acne-patches-star-heart-shapes.webp",
        alt: "Close-up of 10mm Star and 12mm Heart acne patches",
        label: "Shapes & Sizes",
      },
      {
        src: "/images/products/beauty-lifestyle/acne-patches/acne-patches-star-heart-how-it-works.webp",
        alt: "Diagram showing how Lovy Bee hydrocolloid patch draws out excess oil and impurities",
        label: "How It Works",
      },
      {
        src: "/images/products/beauty-lifestyle/acne-patches/acne-patches-star-heart-features.webp",
        alt: "Lovy Bee Star and Heart Acne Patches 36-patch pack details",
        label: "Pack Details",
      },
    ],
    keyFeatures: [
      "36 patches per box: Star (10 mm) and Heart (12 mm)",
      "Absorbs excess oil and impurities",
      "Protects spots from dirt and touching",
      "For day or night wear",
    ],
    specifications: [
      { label: "Patch Count", value: "36 Patches" },
      { label: "Shapes", value: "Star & Heart" },
      { label: "Sizes", value: "10 mm (Star) & 12 mm (Heart)" },
      { label: "Type", value: "Hydrocolloid Spot Cover" },
    ],
    usageInfo: "Apply onto clean, dry skin before skincare creams or makeup; peel off gently after use.",
    badge: "36 Patches",
    featured: true,
    visible: true,
    dateAdded: "2026-11-10",
    lastUpdated: "2026-11-29",
    keywords: ["acne patches", "pimple patch", "star", "heart", "hydrocolloid", "skincare"],
  },
  {
    id: "lb-bl-002",
    name: "Invisible Circle Hydrocolloid Acne Patches (36 Patches)",
    slug: "invisible-circle-hydrocolloid-acne-patches",
    category: "beauty-lifestyle",
    subcategory: "acne-patches",
    shortDescription:
      "36 translucent round hydrocolloid patches in 10 mm and 12 mm.",
    detailedDescription:
      "Thin, translucent round patches in 10 mm and 12 mm, 36 per pack. They come in a sealed pouch inside a box with a heart-shaped window.",
    featuredImage: {
      src: "/images/products/beauty-lifestyle/acne-patches/acne-patches-invisible-box.webp",
      alt: "Lovy Bee Invisible Protection 36 Acne Patches front box",
    },
    images: [
      {
        src: "/images/products/beauty-lifestyle/acne-patches/acne-patches-invisible-box.webp",
        alt: "Lovy Bee Invisible Acne Patches 36-count pink heart-window box",
        label: "Box Front",
      },
      {
        src: "/images/products/beauty-lifestyle/acne-patches/acne-patches-invisible-pouch.webp",
        alt: "Sealed inner sheet of 36 translucent round acne patches beside box",
        label: "Patch Sheet",
      },
      {
        src: "/images/products/beauty-lifestyle/acne-patches/acne-patches-invisible-in-hand.webp",
        alt: "Hand holding Lovy Bee Invisible Acne Patches pouch",
        label: "In Hand",
      },
    ],
    keyFeatures: [
      "36 translucent round patches per pack",
      "Two sizes: 10 mm and 12 mm",
      "Resealable inner sleeve inside a heart-window box",
    ],
    specifications: [
      { label: "Patch Count", value: "36 Patches" },
      { label: "Shape", value: "Round (Invisible)" },
      { label: "Sizes", value: "10 mm & 12 mm" },
      { label: "Type", value: "Hydrocolloid Spot Cover" },
    ],
    usageInfo: "Cleanse and dry the area, press a patch gently over the spot, and leave on for several hours or overnight.",
    featured: true,
    visible: true,
    dateAdded: "2026-11-11",
    lastUpdated: "2026-11-29",
    keywords: ["invisible acne patch", "pimple patch", "clear patch", "hydrocolloid", "skincare"],
  },
  {
    id: "lb-bl-003",
    name: "Butterfly Lip Balm & Eyeliner Holder Keychain",
    slug: "butterfly-lip-balm-eyeliner-holder-keychain",
    category: "beauty-lifestyle",
    subcategory: "lip-balm-eyeliner-holders",
    shortDescription:
      "Twist-lock PETG keychain tube for lip balm or eyeliner, embossed with butterflies.",
    detailedDescription:
      "A PETG tube with a raised butterfly pattern and a twist-to-open cap. It comes with a metal lobster clasp and a mini flower charm, and holds a lip balm or an eyeliner. Clips onto a bag, a tote or your keys.",
    featuredImage: {
      src: "/images/products/beauty-lifestyle/lip-balm-eyeliner-holders/butterfly-lip-balm-eyeliner-keychain.webp",
      alt: "Butterfly Lip Balm and Eyeliner Holder Keychain in Purple, Grass Green, and Baby Pink",
    },
    images: [
      {
        src: "/images/products/beauty-lifestyle/lip-balm-eyeliner-holders/butterfly-lip-balm-eyeliner-keychain.webp",
        alt: "Lovy Bee Butterfly Lip Balm and Eyeliner Holder Keychain in three colours",
        label: "3 Colours",
      },
    ],
    availableColours: ["Purple", "Grass Green", "Baby Pink"],
    variants: [
      { id: "bf-purple", name: "Purple", swatchHex: "#8B5CF6", imageIndex: 0 },
      { id: "bf-green", name: "Grass Green", swatchHex: "#65A30D", imageIndex: 0 },
      { id: "bf-pink", name: "Baby Pink", swatchHex: "#F9A8D4", imageIndex: 0 },
    ],
    keyFeatures: [
      "PETG plastic, odourless and non-toxic",
      "Twist-to-open cap",
      "Metal lobster clasp and mini flower charm",
      "Lightweight and easy to rinse clean",
    ],
    specifications: [
      { label: "Material", value: "PETG Plastic & Metal Clasp" },
      { label: "Closure", value: "Twist-to-Open Lock" },
      { label: "Colours", value: "Purple, Grass Green, Baby Pink" },
    ],
    badge: "New",
    featured: true,
    visible: true,
    dateAdded: "2026-11-12",
    lastUpdated: "2026-11-29",
    keywords: ["lip balm holder", "eyeliner holder", "butterfly keychain", "bag charm", "petg"],
  },
  {
    id: "lb-bl-004",
    name: "Heart Lip Balm & Eyeliner Holder Keychain",
    slug: "heart-lip-balm-eyeliner-holder-keychain",
    category: "beauty-lifestyle",
    subcategory: "lip-balm-eyeliner-holders",
    shortDescription:
      "Twist-lock PETG keychain tube for lip balm or eyeliner, embossed with hearts, with a Lovy Bee heart charm.",
    detailedDescription:
      "A PETG tube embossed all over with hearts, with a Lovy Bee heart charm and a swivel clasp. The twist-lock cap keeps a lip balm or an eyeliner closed inside a bag or pouch.",
    featuredImage: {
      src: "/images/products/beauty-lifestyle/lip-balm-eyeliner-holders/heart-lip-balm-eyeliner-keychain.webp",
      alt: "Heart Lip Balm and Eyeliner Holder Keychain in Purple, Red, and Baby Pink",
    },
    images: [
      {
        src: "/images/products/beauty-lifestyle/lip-balm-eyeliner-holders/heart-lip-balm-eyeliner-keychain.webp",
        alt: "Lovy Bee Heart Lip Balm and Eyeliner Holder Keychain in Purple, Red, and Baby Pink",
        label: "3 Colours",
      },
    ],
    availableColours: ["Purple", "Red", "Baby Pink"],
    variants: [
      { id: "ht-purple", name: "Purple", swatchHex: "#9333EA", imageIndex: 0 },
      { id: "ht-red", name: "Red", swatchHex: "#DC2626", imageIndex: 0 },
      { id: "ht-pink", name: "Baby Pink", swatchHex: "#F9A8D4", imageIndex: 0 },
    ],
    keyFeatures: [
      "Embossed heart pattern and Lovy Bee heart charm",
      "PETG plastic, non-toxic and reusable",
      "Twist-lock cap",
      "Fits everyday lip balms, eyeliners and slim items",
    ],
    specifications: [
      { label: "Material", value: "PETG Plastic & Metal Clasp" },
      { label: "Closure", value: "Secure Twist Lock" },
      { label: "Colours", value: "Purple, Red, Baby Pink" },
    ],
    featured: false,
    visible: true,
    dateAdded: "2026-11-13",
    lastUpdated: "2026-11-29",
    keywords: ["heart keychain", "lip balm holder", "eyeliner case", "gift for her"],
  },
  {
    id: "lb-bl-005",
    name: "Embossed Mini Storage Keychain",
    slug: "embossed-mini-storage-keychain",
    category: "beauty-lifestyle",
    subcategory: "keychains",
    shortDescription:
      "Screw-top mini stash jar on a metal keychain in Pastel Lavender (Butterfly), Hot Pink (Floral), and Crimson Red (Heart).",
    detailedDescription:
      "A compact screw-top storage jar with raised surface relief on the lid and base, paired with a metal chain, swivel clasp, and a matching charm. Available in Pastel Lavender with embossed butterflies, Hot Pink with five-petal flowers, and Crimson Red with embossed hearts—sized to hold rings, stud earrings, tablets, hair pins, or coins.",
    featuredImage: {
      src: "/images/products/beauty-lifestyle/mini-storage-keychains/butterfly-mini-storage-keychain-lavender.webp",
      alt: "Embossed Mini Storage Keychain shown open in Pastel Lavender Butterfly edition",
    },
    images: [
      {
        src: "/images/products/beauty-lifestyle/mini-storage-keychains/butterfly-mini-storage-keychain-lavender.webp",
        alt: "Pastel Lavender Butterfly Embossed Mini Storage Keychain open showing screw threads",
        label: "Lavender · Butterfly",
      },
      {
        src: "/images/products/beauty-lifestyle/mini-storage-keychains/floral-mini-storage-keychain-pink.webp",
        alt: "Hot Pink Floral Embossed Mini Storage Keychain open",
        label: "Hot Pink · Floral",
      },
      {
        src: "/images/products/beauty-lifestyle/mini-storage-keychains/heart-mini-storage-keychain-red.webp",
        alt: "Crimson Red Heart Embossed Mini Storage Keychain open",
        label: "Crimson Red · Heart",
      },
    ],
    availableColours: [
      "Pastel Lavender (Butterfly)",
      "Hot Pink (Floral)",
      "Crimson Red (Heart)",
    ],
    variants: [
      {
        id: "mini-lavender-butterfly",
        name: "Lavender (Butterfly)",
        swatchHex: "#C9B6E4",
        imageIndex: 0,
      },
      {
        id: "mini-pink-floral",
        name: "Hot Pink (Floral)",
        swatchHex: "#F42B92",
        imageIndex: 1,
      },
      {
        id: "mini-red-heart",
        name: "Crimson Red (Heart)",
        swatchHex: "#D11F2A",
        imageIndex: 2,
      },
    ],
    keyFeatures: [
      "Threaded screw-top closure keeps small items secure",
      "Raised relief pattern matching each colour: Butterfly, Floral, or Heart",
      "Metal chain, swivel keyring clasp, and matching mini motif charm",
      "Sized for rings, stud earrings, tablets, hair pins, or coins",
    ],
    specifications: [
      { label: "Closure", value: "Threaded Screw-Top Lid" },
      { label: "Motifs", value: "Butterfly, Floral, Heart" },
      { label: "Hardware", value: "Metal Chain, Clasp & Motif Charm" },
    ],
    badge: "3 Colours",
    featured: true,
    visible: true,
    dateAdded: "2026-11-16",
    lastUpdated: "2026-12-01",
    keywords: [
      "mini jar",
      "pillbox keychain",
      "earring holder",
      "lavender",
      "butterfly",
      "floral keychain",
      "pink mini container",
      "red keychain",
      "heart jar",
      "bag charm",
    ],
  },
];
