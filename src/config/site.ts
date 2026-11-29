export const siteConfig = {
  brand: {
    name: "Lovy Bee",
    wordmark: "LovyBêe™",
    tagline: "Love Your Skin. Be Your Best.",
    shortDescription:
      "Lovy Bee makes 3D-printed ambient lamps, controller stands, hydrocolloid acne patches, and carry-along beauty keychains—available to browse here and buy on Amazon and Flipkart.",
    logo: {
      src: "/images/brand/lovybee-logo.webp",
      alt: "Lovy Bee official round logo",
    },
  },
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "https://lovybee.co.in").replace(/\/+$/, ""),
  announcementBar: {
    enabled: false,
    text: "",
    ctaLabel: "",
    ctaHref: "/shop/",
  },
  social: {
    instagramHandle: "@lovybee.co.in",
    instagramUrl: "https://www.instagram.com/lovybee.co.in/",
  },
  marketplaces: {
    amazonStoreUrl: "", // Optional: add official Lovy Bee Amazon storefront URL when live
    flipkartStoreUrl: "", // Optional: add official Lovy Bee Flipkart storefront URL when live
    disclaimer:
      "Prices, availability, delivery and returns are subject to the respective marketplace.",
    orderEnquiryNote:
      "For order status, shipping, replacements, or returns on purchases made via Amazon or Flipkart, please contact the respective marketplace support directly.",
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
