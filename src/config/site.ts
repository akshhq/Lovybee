export const siteConfig = {
  brand: {
    name: "Lovy Bee",
    wordmark: "LovyBêe™",
    alternateNames: ["LovyBee", "LovyBêe"],
    tagline: "Love Your Skin. Be Your Best.",
    shortDescription:
      "Independent Indian brand offering Skin care & Beauty essentials and Lifestyle products, including 3D-printed lamps, desk pieces and controller stands.",
    logo: {
      src: "/images/brand/lovybee-logo.webp",
      alt: "Lovy Bee official circular logo with butterfly emblem",
    },
  },
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "https://lovybee.com").replace(/\/+$/, ""),
  language: "en-IN",
  locale: "en_IN",
  country: "IN",
  currency: "INR",
  allowIndexing: process.env.NEXT_PUBLIC_ALLOW_INDEXING === "1",
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "",
    bing: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION || "",
  },
  social: {
    instagramHandle: "@lovybee.co.in",
    instagramUrl: "https://www.instagram.com/lovybee.co.in/",
  },
  marketplaces: {
    amazonStoreUrl: "", // Optional: add official Lovy Bee Amazon storefront URL when live
    flipkartStoreUrl: "", // Optional: add official Lovy Bee Flipkart storefront URL when live
    disclaimer:
      "For marketplace purchases, the marketplace handles price, stock, delivery and returns.",
    orderEnquiryNote:
      "Orders placed on Amazon or Flipkart are handled by that marketplace. For order status, shipping, replacements or returns, use their support.",
  },
  contact: {
    email: "", // Optional: e.g. "hello@lovybee.co.in"
    phone: "", // Optional: e.g. "+91 ..."
    whatsappNumber: "", // Optional: digits with country code, e.g. "9198XXXXXXXX"
    whatsappMessage: "Hi Lovy Bee! I have a question about one of your products.",
    formEndpoint: process.env.NEXT_PUBLIC_CONTACT_FORM_ENDPOINT || "",
    locationLabel: "India",
  },
  copyrightYear: 2026,
} as const;
