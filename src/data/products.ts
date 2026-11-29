import type { Product } from "../types/catalog";

/**
 * Centralized Lovy Bee product catalogue.
 * To add, update, or hide a product: edit this array and rebuild (`npm run build`).
 * Keep amazonUrl / flipkartUrl empty until the exact product listing URL is live.
 */
export const products: Product[] = [
  {
    id: "lb-3d-001",
    name: "Botanical Leaf Translucent Table Lamp",
    slug: "botanical-leaf-translucent-table-lamp",
    category: "3d-creations",
    subcategory: "lamps-lighting",
    shortDescription: "Fluted translucent shade with raised leaf veining on a carved olive base.",
    detailedDescription:
      "A warm glow for your desk or bedside. The Botanical Leaf Translucent Table Lamp pairs a pleated shade embossed with overlapping leaf ribs and an organic textured olive pedestal that anchors the silhouette without crowding small tables.",
    featuredImage: {
      src: "/images/products/3d-creations/lamps-lighting/botanical-leaf-lamp-02.webp",
      alt: "Botanical Leaf Translucent Table Lamp glowing warmly on a wooden table",
    },
    images: [
      {
        src: "/images/products/3d-creations/lamps-lighting/botanical-leaf-lamp-02.webp",
        alt: "Botanical Leaf Translucent Table Lamp angled view with greenery",
        label: "Side Angle",
      },
      {
        src: "/images/products/3d-creations/lamps-lighting/botanical-leaf-lamp-01.webp",
        alt: "Botanical Leaf Translucent Table Lamp straight front view",
        label: "Front Profile",
      },
      {
        src: "/images/products/3d-creations/lamps-lighting/botanical-leaf-lamp-03.webp",
        alt: "Botanical Leaf Translucent Table Lamp styled beside candles and plants",
        label: "On Desk",
      },
    ],
    keyFeatures: [
      "Pleated translucent shade embossed with botanical leaf veining",
      "Diffuses bulb light softly for bedside tables and desks",
      "Textured olive-toned pedestal base",
    ],
    usageInfo: "Use indoors on a flat dry surface with a low-heat warm LED bulb.",
    featured: true,
    visible: true,
    dateAdded: "2026-11-01",
    lastUpdated: "2026-11-29",
    keywords: ["lamp", "table lamp", "botanical", "leaf", "lighting", "3d printed"],
  },
  {
    id: "lb-3d-002",
    name: "Mountain Peak Ambient Lamp",
    slug: "mountain-peak-ambient-lamp",
    category: "3d-creations",
    subcategory: "lamps-lighting",
    shortDescription: "Striated mountain-ridge shade resting on a clean circular plinth.",
    detailedDescription:
      "Vertical ridge lines catch warm interior light differently along each slope, turning a compact bedside or shelf corner into a glowing alpine silhouette.",
    featuredImage: {
      src: "/images/products/3d-creations/lamps-lighting/mountain-peak-lamp-02.webp",
      alt: "Mountain Peak Ambient Lamp glowing in warm tones on a wooden table",
    },
    images: [
      {
        src: "/images/products/3d-creations/lamps-lighting/mountain-peak-lamp-02.webp",
        alt: "Mountain Peak Ambient Lamp warm interior styling",
        label: "Warm Glow",
      },
      {
        src: "/images/products/3d-creations/lamps-lighting/mountain-peak-lamp-01.webp",
        alt: "Mountain Peak Ambient Lamp close-up on circular base",
        label: "Ridge Detail",
      },
    ],
    keyFeatures: [
      "Multi-peak faceted silhouette with vertical surface striations",
      "Graduated glow across thick and thin ridge walls",
      "Compact round base suited for shelves and side tables",
    ],
    usageInfo: "Place on a flat indoor surface away from moisture.",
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
    shortDescription: "Helical ribbed table lamp in Translucent, Blue, or crisp matte White.",
    detailedDescription:
      "Continuous spiral ribs wrap around a rounded vessel shade for layered evening light. Pick Translucent for a soft amber glow, Blue for saturated room colour, or matte White for clean daytime contrast.",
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
        label: "3 Colours",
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
      "Continuous twisted rib geometry for soft light diffusion",
      "Offered in Translucent, Blue, and White finishes",
      "Compact footprint for nightstands and study desks",
    ],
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
    shortDescription: "Two-tier vertical desk dock for two DualSense controllers.",
    detailedDescription:
      "Docks two PS5 controllers vertically so your desk stays open. Built with textured black side frames, clean white cradle plates, and inset PlayStation detailing.",
    featuredImage: {
      src: "/images/products/3d-creations/gaming-accessories/ps5-dual-controller-stand-controllers-desk.webp",
      alt: "PS5 Dual Controller Stand holding two controllers on a wooden desk",
    },
    images: [
      {
        src: "/images/products/3d-creations/gaming-accessories/ps5-dual-controller-stand-controllers-desk.webp",
        alt: "PS5 Dual Controller Stand holding two controllers on wood desk",
        label: "Desk Setup",
      },
      {
        src: "/images/products/3d-creations/gaming-accessories/ps5-dual-controller-stand-controllers-studio.webp",
        alt: "PS5 Dual Controller Stand holding two controllers on white background",
        label: "Dual Docked",
      },
      {
        src: "/images/products/3d-creations/gaming-accessories/ps5-dual-controller-stand-studio.webp",
        alt: "PS5 Dual Controller Stand empty clean studio cutout",
        label: "Frame Profile",
      },
      {
        src: "/images/products/3d-creations/gaming-accessories/ps5-dual-controller-stand-angled.webp",
        alt: "PS5 Dual Controller Stand angled side view showing PS5 lettering",
        label: "Side View",
      },
      {
        src: "/images/products/3d-creations/gaming-accessories/ps5-dual-controller-stand-empty.webp",
        alt: "PS5 Dual Controller Stand straight side view on wood desk",
        label: "Empty Stand",
      },
    ],
    availableColours: ["Black & White"],
    keyFeatures: [
      "Vertical two-tier cradle holds two controllers at once",
      "Textured matte black perimeter with smooth white inlay faces",
      "Flat rectangular base sits steady on desks and TV consoles",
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
    shortDescription: "Matte black desk cradle shaped around Square, Triangle, Cross, and Circle.",
    detailedDescription:
      "A compact single-controller stand sculpted from the four PlayStation symbols. The textured matte black finish blends cleanly onto dark monitor setups while the recessed top saddle keeps one controller balanced.",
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
        label: "Empty Base",
      },
    ],
    availableColours: ["Matte Black"],
    keyFeatures: [
      "Sculpted Square, Triangle, X, and Circle geometric block",
      "Recessed upper saddle supports one wireless controller",
      "Matte textured surface reduces visible scuffs",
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
    shortDescription: "Faceted matte black skull bust built to rest a wireless controller.",
    detailedDescription:
      "A low-poly faceted skull on a circular plinth whose brow cradles a PS5 or standard wireless controller directly beside your screen.",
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
      "Faceted low-poly geometry in matte black",
      "Wide circular base for steady desk balance",
      "Supports standard modern wireless controllers",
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
    shortDescription: "Textured black coupe front silhouette wall clock with recessed ///M cutout.",
    detailedDescription:
      "Built for car rooms, garages, and studio walls—a circular matte-textured wall clock featuring layered front-grille lines and a bold recessed ///M cutout.",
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
      "Layered coupe front-end silhouette with cutout detailing",
      "Recessed ///M lettering across lower dial",
      "Matte textured black face with slim black clock hands",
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
    shortDescription: "Compact pink square mic flag moulded to hold wireless mini mics on handheld grips.",
    detailedDescription:
      "Built for street interviews, podcasts, and reels using clip-on wireless mini mics. The square pink housing includes an internal slot that secures your mic transmitter atop a handheld stick.",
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
      "Contoured internal pocket fits compact clip-on wireless mini mics",
      "Lightweight square block for comfortable handheld recording",
      "Clean flat faces frame clearly on camera",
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
    shortDescription: "Dual-clamp stem holder that keeps a hookah hose parked upright beside the shaft.",
    detailedDescription:
      "Clips directly onto the metal stem with a locking red wedge while dual blue C-clamps hold the hose handle off tables between sessions.",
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
      "Twin front C-clips hold the hose shaft securely",
      "Snap-on stem collar with red locking tab",
      "Lightweight, washable 3D-printed body",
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
    shortDescription: "36 pink hydrocolloid spot covers in 10 mm Star and 12 mm Heart shapes.",
    detailedDescription:
      "Each heart-window box carries 36 pink hydrocolloid spot covers—10 mm stars for smaller spots and 12 mm hearts for larger areas—that shield skin from dirt and picking while absorbing excess oil.",
    featuredImage: {
      src: "/images/products/beauty-lifestyle/acne-patches/acne-patches-star-heart-lifestyle.webp",
      alt: "Lovy Bee Star and Heart Acne Patches 36-pack with model wearing a pink star patch",
    },
    images: [
      {
        src: "/images/products/beauty-lifestyle/acne-patches/acne-patches-star-heart-lifestyle.webp",
        alt: "Lovy Bee Star and Heart Acne Patches lifestyle creative",
        label: "Pack & Wear",
      },
      {
        src: "/images/products/beauty-lifestyle/acne-patches/acne-patches-star-heart-benefits.webp",
        alt: "Star and Heart Acne Patches highlights: absorbs impurities, soothes skin, shields from dirt",
        label: "Highlights",
      },
      {
        src: "/images/products/beauty-lifestyle/acne-patches/acne-patches-star-heart-shapes.webp",
        alt: "Close-up of 10mm Star and 12mm Heart acne patches",
        label: "Shapes & Sizes",
      },
      {
        src: "/images/products/beauty-lifestyle/acne-patches/acne-patches-star-heart-how-it-works.webp",
        alt: "Diagram showing Lovy Bee hydrocolloid patch absorbing excess oil",
        label: "How It Works",
      },
      {
        src: "/images/products/beauty-lifestyle/acne-patches/acne-patches-star-heart-features.webp",
        alt: "Lovy Bee Star and Heart Acne Patches 36-patch pack details",
        label: "Inside Box",
      },
    ],
    keyFeatures: [
      "36 hydrocolloid patches per box (10 mm Star & 12 mm Heart)",
      "Absorbs excess oil and surface impurities",
      "Shields spots from external dirt and touching",
      "Suitable for daytime or overnight wear",
    ],
    specifications: [
      { label: "Patch Count", value: "36 Patches" },
      { label: "Shapes", value: "Star & Heart" },
      { label: "Sizes", value: "10 mm (Star) & 12 mm (Heart)" },
      { label: "Type", value: "Hydrocolloid Spot Cover" },
    ],
    usageInfo: "Apply onto clean, dry skin before creams or makeup; peel off gently after wear.",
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
    shortDescription: "36 translucent round hydrocolloid spot covers in 10 mm and 12 mm diameters.",
    detailedDescription:
      "Low-profile round patches sealed inside a travel pouch—36 translucent hydrocolloid spot covers in 10 mm and 12 mm sizes for quiet day or night wear.",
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
      "Dual 10 mm and 12 mm sizes on a sealed sheet",
      "Blends subtly for daytime outings or sleep",
    ],
    specifications: [
      { label: "Patch Count", value: "36 Patches" },
      { label: "Shape", value: "Round (Translucent)" },
      { label: "Sizes", value: "10 mm & 12 mm" },
      { label: "Type", value: "Hydrocolloid Spot Cover" },
    ],
    usageInfo: "Wash and dry the area, press a patch lightly onto the spot, and leave on overnight or for several hours.",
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
    shortDescription: "Keep your lip balm or eyeliner clipped to your keys or bag in embossed PETG.",
    detailedDescription:
      "Moulded in odorless, reusable PETG plastic with raised butterfly motifs and a matching flower charm. A twist-to-open cap keeps slim lip balms or eyeliners enclosed cleanly on bags, pouches, or keys.",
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
      "Made from reusable, odorless PETG plastic",
      "Twist-to-open cap secures lip balms and slim eyeliners",
      "Includes metal lobster clasp and matching mini flower tag",
    ],
    specifications: [
      { label: "Material", value: "PETG Plastic & Metal Clasp" },
      { label: "Closure", value: "Twist-to-Open Lock" },
      { label: "Colours", value: "Purple, Grass Green, Baby Pink" },
    ],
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
    shortDescription: "Heart-embossed PETG beauty tube with twist lock and Lovy Bee heart tag.",
    detailedDescription:
      "Built for daily totes and travel bags—a slim PETG holder covered in raised hearts with a twist-lock cap, metal clasp, and Lovy Bee heart tag in Purple, Red, or Baby Pink.",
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
      "Raised heart band pattern with matching Lovy Bee heart tag",
      "Odorless PETG plastic rinses clean for reuse",
      "Twist-lock cylinder fits standard lip balms and eyeliners",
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
    name: "Butterfly Embossed Mini Storage Keychain (Lavender)",
    slug: "butterfly-embossed-mini-storage-keychain-lavender",
    category: "beauty-lifestyle",
    subcategory: "keychains",
    shortDescription: "Screw-top lavender pocket jar keychain with embossed butterflies.",
    detailedDescription:
      "A compact threaded container sized for rings, stud earrings, pills, or hair ties—finished in matte pastel lavender with raised butterfly bands and a matching mini butterfly charm.",
    featuredImage: {
      src: "/images/products/beauty-lifestyle/mini-storage-keychains/butterfly-mini-storage-keychain-lavender.webp",
      alt: "Pastel lavender Butterfly Embossed Mini Storage Keychain open showing screw threads",
    },
    images: [
      {
        src: "/images/products/beauty-lifestyle/mini-storage-keychains/butterfly-mini-storage-keychain-lavender.webp",
        alt: "Lavender Butterfly Embossed Mini Storage Keychain open",
        label: "Open Jar",
      },
    ],
    availableColours: ["Pastel Lavender"],
    keyFeatures: [
      "Threaded screw-top lid closes securely inside bags",
      "Embossed butterflies around lid and container rim",
      "Metal chain, clasp, and matching mini charm",
    ],
    featured: false,
    visible: true,
    dateAdded: "2026-11-14",
    lastUpdated: "2026-11-29",
    keywords: ["mini jar", "pillbox keychain", "earring holder", "lavender", "butterfly"],
  },
  {
    id: "lb-bl-006",
    name: "Heart Embossed Mini Storage Keychain (Crimson Red)",
    slug: "heart-embossed-mini-storage-keychain-red",
    category: "beauty-lifestyle",
    subcategory: "keychains",
    shortDescription: "Crimson red screw-lid mini container keychain with raised hearts.",
    detailedDescription:
      "Tuck small earrings, tablets, or spare pins into this crimson red screw-top keychain jar, decorated with raised hearts and an attached heart tag.",
    featuredImage: {
      src: "/images/products/beauty-lifestyle/mini-storage-keychains/heart-mini-storage-keychain-red.webp",
      alt: "Crimson red Heart Embossed Mini Storage Keychain open",
    },
    images: [
      {
        src: "/images/products/beauty-lifestyle/mini-storage-keychains/heart-mini-storage-keychain-red.webp",
        alt: "Crimson red Heart Embossed Mini Storage Keychain open",
        label: "Open Jar",
      },
    ],
    availableColours: ["Crimson Red"],
    keyFeatures: [
      "Deep-thread screw lid holds small items securely",
      "Raised heart motif with dangling heart charm",
      "Clips directly onto keys, totes, and zips",
    ],
    featured: false,
    visible: true,
    dateAdded: "2026-11-15",
    lastUpdated: "2026-11-29",
    keywords: ["red keychain", "heart jar", "mini storage", "gift", "bag charm"],
  },
  {
    id: "lb-bl-007",
    name: "Floral Embossed Mini Storage Keychain (Hot Pink)",
    slug: "floral-embossed-mini-storage-keychain-pink",
    category: "beauty-lifestyle",
    subcategory: "keychains",
    shortDescription: "Hot pink mini screw-top stash keychain with sculpted five-petal flowers.",
    detailedDescription:
      "Finished in bright hot pink with raised blossoms and a dangling flower charm, this threaded mini container clips onto purses and keys to keep tiny everyday pieces from getting lost.",
    featuredImage: {
      src: "/images/products/beauty-lifestyle/mini-storage-keychains/floral-mini-storage-keychain-pink.webp",
      alt: "Hot pink Floral Embossed Mini Storage Keychain open",
    },
    images: [
      {
        src: "/images/products/beauty-lifestyle/mini-storage-keychains/floral-mini-storage-keychain-pink.webp",
        alt: "Hot pink Floral Embossed Mini Storage Keychain open",
        label: "Open Jar",
      },
    ],
    availableColours: ["Hot Pink"],
    keyFeatures: [
      "Sculpted flower band with matching flower charm",
      "Threaded lid protects rings, pins, and small items",
      "Lightweight metal keyring clasp",
    ],
    featured: false,
    visible: true,
    dateAdded: "2026-11-16",
    lastUpdated: "2026-11-29",
    keywords: ["floral keychain", "pink mini container", "keepsake jar", "accessories"],
  },
];
