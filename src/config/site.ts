export const siteConfig = {
  brand: {
    name: "LovyBee",
    wordmark: "LovyBêe™",
    alternateNames: ["Lovy Bee", "LovyBêe"],
    tagline: "Love your skin. Be your best",
    shortDescription:
      "Independent Indian brand offering Skin Care & Beauty essentials and Lifestyle products, including 3D-printed lamps, desk pieces and controller stands.",
    logo: {
      src: "/images/brand/lovybee-logo.webp",
      alt: "LovyBee official circular logo with butterfly emblem",
    },
  },
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "https://lovybee.com").replace(/\/+$/, ""),
  language: "en-IN",
  locale: "en_IN",
  country: "IN",
  currency: "INR",
  allowIndexing: process.env.LOVYBEE_INDEXING === "1",
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "",
    bing: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION || "",
  },
  social: {
    instagramVerified: process.env.LOVYBEE_INSTAGRAM_VERIFIED === "1",
    instagramHandle: "@lovybee.co.in",
    instagramUrl: "https://www.instagram.com/lovybee.co.in/",
  },
  marketplaces: {
    amazonStoreUrl: "", // Optional: add official LovyBee Amazon storefront URL when live
    flipkartStoreUrl: "", // Optional: add official LovyBee Flipkart storefront URL when live
    disclaimer:
      "For marketplace purchases, the marketplace handles price, stock, delivery and returns.",
    orderEnquiryNote:
      "Orders placed on Amazon or Flipkart are handled by that marketplace. For order status, shipping, replacements or returns, use their support.",
  },
  contact: {
    email: "support@lovybee.com",
    ordersEmail: "orders@lovybee.com",
    helloEmail: "hello@lovybee.com",
    phone: "", // Optional: e.g. "+91 ..."
    whatsappNumber: "", // Optional: digits with country code, e.g. "9198XXXXXXXX"
    whatsappMessage: "Hi LovyBee! I have a question about one of your products.",
    formEndpoint: process.env.LOVYBEE_CONTACT || "",
    locationLabel: "India",
  },
  copyrightYear: 2026,
} as const;
