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
    shortDescription:
      "Sculpted translucent shade embossed with layered botanical leaves atop an olive-toned textured pedestal.",
    detailedDescription:
      "Designed to bring organic warmth to bedside tables, desks, and reading corners, the Botanical Leaf Translucent Table Lamp pairs a flared, fluted shade with delicate raised leaf veining. When illuminated, the translucent walls soften the bulb's glow into gentle ambient light while highlighting the natural depth of the botanical relief.",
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
      "Flared pleated shade with embossed botanical leaf relief",
      "Translucent light-diffusing upper body for soft evening ambience",
      "Carved organic-texture olive green base",
      "Suited for nightstands, shelves, and calm work desks",
    ],
    usageInfo: "Place on a flat indoor surface away from moisture; pair with a low-heat warm LED bulb.",
    badge: "Bestseller",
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
      "Faceted alpine ridge lamp that turns warm interior light into a glowing miniature mountain silhouette.",
    detailedDescription:
      "Inspired by rugged Himalayan ridges, the Mountain Peak Ambient Lamp features deeply striated vertical slopes mounted on a clean circular base. Lit from within, thicker and thinner ridges naturally modulate brightness across every peak, creating a serene focal point for living rooms, consoles, and bedside tables.",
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
      "Multi-peak sculptural ridge silhouette with vertical striations",
      "Natural light-and-shadow depth when illuminated",
      "Compact circular plinth suited for shelves and side tables",
    ],
    usageInfo: "Ideal as an evening mood lamp for bedrooms, lounges, and minimalist desks.",
    badge: "Signature Décor",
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
      "Twisted ribbed 3D-printed table lamp available in Translucent, Blue, and White finishes.",
    detailedDescription:
      "Designed to match every mood and space, the Spiral Swirl 3D-Printed Lamp wraps fine helical ribs around a softly curved vessel silhouette. Choose Translucent for a cozy warm glow, Blue for vibrant modern ambience, or crisp matte White for understated daytime elegance.",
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
      "Helical ribbed shade designed for layered light diffusion",
      "Available in Translucent, Blue, and White colour options",
      "Compact footprint suitable for bedside tables, shelves, and gifting",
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
      "Vertical two-tier 3D-printed desk stand crafted in matching PS5 black-and-white contrast.",
    detailedDescription:
      "Keep two DualSense controllers neatly docked without cluttering your gaming desk. Finished in crisp white inner plates with textured black edges, the PS5 Dual Controller Stand features subtle PS5 and PlayStation emblem accents and tiered cradles that keep both controllers upright and easy to grab.",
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
      "Space-saving vertical stack holds two controllers at once",
      "Two-tone textured black frame with clean white inlay panels",
      "Stable flat base sized for desks, TV consoles, and media shelves",
    ],
    badge: "Gamer Pick",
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
      "Textured matte-black desk cradle sculpted from the iconic Square, Triangle, Cross, and Circle geometry.",
    detailedDescription:
      "A clean, architectural perch for your main controller. The PlayStation Symbols Controller Stand stacks bold geometric cutouts—Square, Triangle, X, and Circle—into a single compact pedestal with a contoured top tray that cradles your gamepad neatly below your monitor.",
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
      "Iconic four-symbol geometric block construction",
      "Contoured upper saddle keeps controller balanced and display-ready",
      "Fine matte textured finish resists fingerprints on dark desks",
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
      "Low-poly matte black skull bust engineered to hold a wireless gaming controller at the ready.",
    detailedDescription:
      "Built for bold desk setups, the Matte Skull Controller Stand combines angular low-poly sculpting with a circular weighted-style base and sculpted brow cradle that supports your controller upright right next to your console or monitor.",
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
      "Low-poly faceted skull form in deep matte black",
      "Wide circular plinth for steady balance on desks and shelves",
      "Holds standard modern wireless controllers securely",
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
      "3D-printed textured black performance coupe silhouette wall clock with cutout M emblem.",
    detailedDescription:
      "Created for car enthusiasts, garages, and studio walls, this circular silhouette clock highlights an aggressive front coupe profile and bold recessed ///M cutout against a crisp matte-textured face with sweep clock hands.",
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
      "Detailed layered automotive front-end silhouette",
      "Textured matte finish with crisp recessed ///M lettering",
      "Statement timepiece for bedrooms, workspaces, and enthusiast rooms",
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
      "Lightweight 3D-printed square mic flag engineered to fit wireless clip-on mini mics for interviews & reels.",
    detailedDescription:
      "Stand out in every frame. Designed specifically for content creators, street interviewers, and podcasters using compact clip-on wireless microphones, this lightweight cube snaps cleanly around your mic capsule and attaches to a handheld grip for an instant broadcast-ready look.",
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
      "Precision internal channel made to fit compact wireless mini mics",
      "Lightweight and compact for effortless handheld reels and interviews",
      "Secure friction fit keeps your mic steady on the move",
    ],
    badge: "Creator Pick",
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
      "Snap-on dual-clip 3D-printed stem holder that keeps your hookah hose parked cleanly beside the shaft.",
    detailedDescription:
      "No more resting hoses on tables or dropping mouthpieces. This snap-on 3D-printed clip grips the central stem with a locking red tab while dual front C-clamps hold the hose handle firmly at arm's reach.",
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
      "Dual hose cradle keeps mouthpiece elevated and tidy",
      "Snug stem clamp with contrasting locking wedge",
      "Durable lightweight 3D-printed construction",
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
      "36 pink Star (10mm) and Heart (12mm) hydrocolloid spot covers designed to absorb impurities and protect skin.",
    detailedDescription:
      "Turn spot care into a cute, gentle ritual. Each pack includes 36 hydrocolloid acne patches in two playful shapes—10mm Stars for smaller spots and 12mm Hearts for larger blemishes—designed to absorb excess oil and impurities, soothe visible redness, and shield skin from dirt and picking.",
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
      "36 hydrocolloid patches per box in Star (10mm) & Heart (12mm)",
      "Absorbs excess oil and pimple impurities gently",
      "Protects spots from dirt, bacteria, and accidental touching",
      "Suitable for day and night wear",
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
      "Discreet translucent round hydrocolloid patches in 10mm and 12mm sizes for subtle day-and-night protection.",
    detailedDescription:
      "For days when you want low-key coverage that blends quietly into your routine, Lovy Bee's Invisible Circle Acne Patches pack 36 ultra-clean round hydrocolloid spot covers in 10mm and 12mm diameters inside a sealed travel-friendly pouch.",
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
      "Dual sizing: 10 mm and 12 mm circles for targeted fit",
      "Discreet invisible protection for daytime errands or overnight wear",
      "Hygienic resealable inner sleeve inside heart-window box",
    ],
    specifications: [
      { label: "Patch Count", value: "36 Patches" },
      { label: "Shape", value: "Round (Invisible)" },
      { label: "Sizes", value: "10 mm & 12 mm" },
      { label: "Type", value: "Hydrocolloid Spot Cover" },
    ],
    usageInfo: "Cleanse and dry the area, press a patch gently over the spot, and leave on for several hours or overnight.",
    badge: "Invisible Fit",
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
      "Embossed butterfly PETG keychain tube with flower charm and twist-to-open lock for lip balm or eyeliner.",
    detailedDescription:
      "Carry beauty everywhere without digging to the bottom of your bag. Crafted from durable, non-toxic PETG plastic with raised butterfly embossing and a matching mini flower charm, this compact twist-lock cylinder keeps your go-to lip balm or eyeliner clipped securely to bags, totes, and keys.",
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
      "Made with durable, odorless, non-toxic PETG plastic",
      "Secure twist-to-open cap keeps lip balm or eyeliner safely enclosed",
      "Includes metal lobster clasp and matching mini flower charm",
      "Lightweight, easy to rinse clean, and ready for travel or gifting",
    ],
    specifications: [
      { label: "Material", value: "PETG Plastic & Metal Clasp" },
      { label: "Closure", value: "Twist-to-Open Lock" },
      { label: "Colours", value: "Purple, Grass Green, Baby Pink" },
    ],
    badge: "New Arrival",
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
      "Heart-embossed PETG beauty keychain tube featuring a signature Lovy Bee heart tag and twist lock.",
    detailedDescription:
      "Small in size, big on charm. The Heart Lip Balm & Eyeliner Holder Keychain wraps your daily lip balm or eyeliner in embossed hearts, complete with a branded Lovy Bee heart charm and sturdy swivel clasp—built for totes, pouches, travel backpacks, and thoughtful gifts.",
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
      "Embossed all-over heart pattern with Lovy Bee heart charm",
      "Made with non-toxic, reusable PETG plastic",
      "Secure twist-lock cap prevents accidental spills in bags",
      "Fits everyday lip balms, eyeliners, and slim essentials",
    ],
    specifications: [
      { label: "Material", value: "PETG Plastic & Metal Clasp" },
      { label: "Closure", value: "Secure Twist Lock" },
      { label: "Colours", value: "Purple, Red, Baby Pink" },
    ],
    badge: "Gift Pick",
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
    shortDescription:
      "Pastel lavender screw-top mini stash jar keychain with delicate raised butterfly detailing.",
    detailedDescription:
      "A tiny pocket organizer with charm to spare. This pastel lavender screw-top container keychain features sculpted butterflies wrapping both lid and base, plus a matching charm clip—ideal for rings, stud earrings, pills, hair ties, or small daily keepsakes.",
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
      "Threaded screw-top lid keeps tiny items secure on the go",
      "Raised butterfly relief around cap and jar rim",
      "Attached metal chain, clasp, and matching mini charm",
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
    shortDescription:
      "Vibrant crimson red screw-lid mini container keychain with raised heart motif and charm.",
    detailedDescription:
      "Bold red and delightfully compact, the Heart Embossed Mini Storage Keychain stashes small earrings, hair pins, or emergency essentials inside a threaded mini jar topped with a matching heart charm and sturdy keyring clasp.",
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
      "Secure screw-on lid for jewellery, tablets, or coins",
      "Raised heart band pattern with dangling heart tag",
      "Clips easily onto handbags, backpacks, and keys",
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
    shortDescription:
      "Bright hot-pink mini keepsake jar keychain decorated with five-petal flowers and flower charm.",
    detailedDescription:
      "Playful floral embossing meets everyday utility. Finished in vibrant hot pink with a matching dangling flower charm, this screw-top mini container clips onto purses and keys so small essentials never get lost.",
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
      "Sculpted five-petal floral relief with matching flower charm",
      "Smooth threaded closure protects rings, pins, and small items",
      "Lightweight keyring clasp for everyday bags",
    ],
    featured: false,
    visible: true,
    dateAdded: "2026-11-16",
    lastUpdated: "2026-11-29",
    keywords: ["floral keychain", "pink mini container", "keepsake jar", "accessories"],
  },
];
