import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Layers,
  Palette,
  ShoppingBag,
} from "lucide-react";
import Link from "next/link";
import { InstagramIcon } from "@/components/BrandIcons";
import { FeaturedShowcase } from "@/components/FeaturedShowcase";
import { HeroCarousel } from "@/components/HeroCarousel";
import { FadeIn } from "@/components/MotionPrimitives";
import { orderedCategories } from "@/config/categories";
import { siteConfig } from "@/config/site";
import { assetUrl } from "@/lib/assets";
import { getVisibleProducts } from "@/lib/catalog";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Lovy Bee — Little Things. Lovely Living.",
  description: siteConfig.brand.shortDescription,
  path: "/",
});

const categoryStrip = [
  {
    label: "Lamps & Lighting",
    href: "/shop/?category=3d-creations&subcategory=lamps-lighting",
    image: "/images/products/3d-creations/lamps-lighting/botanical-leaf-lamp-02.webp",
    alt: "3D-printed table lamps",
    tone: "bg-[#F8F0E5]",
  },
  {
    label: "Acne Patches",
    href: "/shop/?category=beauty-lifestyle&subcategory=acne-patches",
    image: "/images/products/beauty-lifestyle/acne-patches/acne-patches-star-heart-lifestyle.webp",
    alt: "Hydrocolloid acne patches",
    tone: "bg-[#FFEBF2]",
  },
  {
    label: "Gaming Stands",
    href: "/shop/?category=3d-creations&subcategory=gaming-accessories",
    image: "/images/products/3d-creations/gaming-accessories/ps5-dual-controller-stand-controllers-studio.webp",
    alt: "PS5 controller desk stands",
    tone: "bg-[#EEF1F5]",
  },
  {
    label: "Lip Balm Holders",
    href: "/shop/?category=beauty-lifestyle&subcategory=lip-balm-eyeliner-holders",
    image: "/images/products/beauty-lifestyle/lip-balm-eyeliner-holders/butterfly-lip-balm-eyeliner-keychain.webp",
    alt: "Butterfly lip balm and eyeliner holder keychains",
    tone: "bg-[#F3ECFD]",
  },
  {
    label: "Mini Jars",
    href: "/shop/?category=beauty-lifestyle&subcategory=keychains",
    image: "/images/products/beauty-lifestyle/mini-storage-keychains/butterfly-mini-storage-keychain-lavender.webp",
    alt: "Embossed mini storage keychains",
    tone: "bg-[#FDF0F6]",
  },
  {
    label: "Home Décor",
    href: "/shop/?category=3d-creations&subcategory=home-decor",
    image: "/images/products/3d-creations/home-decor/motorsport-wall-clock-01.webp",
    alt: "3D-printed wall clock decor",
    tone: "bg-[#F3EFEA]",
  },
  {
    label: "Creator & Utility",
    href: "/shop/?category=3d-creations&subcategory=functional-accessories",
    image: "/images/products/3d-creations/functional-accessories/mini-mic-flag-cube-lifestyle.webp",
    alt: "Creator mini mic flag cube",
    tone: "bg-[#F6EEF2]",
  },
];

const whyLovyBeePillars = [
  {
    icon: Palette,
    title: "Creative & Thoughtful Designs",
    description: "Sculpted textures and expressive details crafted for everyday joy.",
  },
  {
    icon: Layers,
    title: "Unique Product Collections",
    description: "3D-printed lighting & desk pieces alongside beauty essentials.",
  },
  {
    icon: CheckCircle2,
    title: "Everyday Functionality",
    description: "Sized and built for real desks, nightstands, and bags.",
  },
  {
    icon: ShoppingBag,
    title: "Convenient Marketplace Shopping",
    description: "Browse here and buy directly on Amazon or Flipkart.",
  },
];

const instagramGallery = [
  {
    src: "/images/products/beauty-lifestyle/acne-patches/acne-patches-star-heart-lifestyle.webp",
    alt: "Lovy Bee Star & Heart Hydrocolloid Acne Patches",
    href: "/products/star-heart-hydrocolloid-acne-patches/",
  },
  {
    src: "/images/products/3d-creations/lamps-lighting/botanical-leaf-lamp-02.webp",
    alt: "Botanical Leaf Translucent Table Lamp",
    href: "/products/botanical-leaf-translucent-table-lamp/",
  },
  {
    src: "/images/products/beauty-lifestyle/lip-balm-eyeliner-holders/heart-lip-balm-eyeliner-keychain.webp",
    alt: "Heart Lip Balm and Eyeliner Holder Keychain",
    href: "/products/heart-lip-balm-eyeliner-holder-keychain/",
  },
  {
    src: "/images/products/3d-creations/gaming-accessories/ps5-dual-controller-stand-controllers-desk.webp",
    alt: "PS5 Dual Controller Stand on gaming desk",
    href: "/products/ps5-dual-controller-stand/",
  },
  {
    src: "/images/products/3d-creations/lamps-lighting/mountain-peak-lamp-02.webp",
    alt: "Mountain Peak Ambient Lamp warm glow",
    href: "/products/mountain-peak-ambient-lamp/",
  },
  {
    src: "/images/products/3d-creations/functional-accessories/mini-mic-flag-cube-lifestyle.webp",
    alt: "Creator Mini Mic Flag Cube in use",
    href: "/products/creator-mini-mic-flag-cube/",
  },
];

export default function HomePage() {
  const allProducts = getVisibleProducts();

  return (
    <div className="bg-white">
      {/* 1. Aqualogica-Style Campaign Hero Carousel */}
      <HeroCarousel />

      {/* 2. Thin Brand Promise / USP Strip directly beneath Hero */}
      <section className="bg-white border-b border-[#252525]/8 py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {whyLovyBeePillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-[#FFF1F5] text-[#923D62] shrink-0">
                    <Icon className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-sans text-xs sm:text-sm font-semibold text-[#252525] leading-snug">
                      {pillar.title}
                    </h2>
                    <p className="text-[11px] sm:text-xs text-[#5E5459] mt-0.5 leading-snug hidden sm:block">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Quick Category Navigator (Aqualogica circular/squircle concern strip) */}
      <section className="py-10 sm:py-12 bg-[#FFF9F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#252525] text-center">
            Explore by Category
          </h2>

          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-5">
            {categoryStrip.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="group flex flex-col items-center text-center gap-2.5"
              >
                <div
                  className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden ${item.tone} border-2 border-white shadow-sm transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:ring-2 group-hover:ring-[#E89AB5]`}
                >
                  <img
                    src={assetUrl(item.image)}
                    alt={item.alt}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <span className="text-xs sm:text-[13px] font-medium text-[#252525] group-hover:text-[#923D62] transition-colors leading-tight">
                  {item.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Colour-Coded Collection Ranges (3D Creations vs Beauty & Lifestyle) */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <FadeIn className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#252525]">
              Shop by Collection
            </h2>
            <p className="text-sm text-[#5E5459] max-w-md">
              Colour-coded ranges bridging tactile 3D creations and everyday beauty essentials.
            </p>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {orderedCategories.map((cat, idx) => {
              const is3D = cat.slug === "3d-creations";
              return (
                <FadeIn key={cat.slug} delay={idx * 0.06}>
                  <Link
                    href={cat.href}
                    className={`group flex flex-col sm:flex-row items-stretch rounded-3xl overflow-hidden border transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card)] ${
                      is3D
                        ? "bg-[#F5EFEA] border-[#252525]/10"
                        : "bg-[#FFEBF2] border-[#E89AB5]/45"
                    }`}
                  >
                    <div className="sm:w-5/12 aspect-[4/3] sm:aspect-auto overflow-hidden">
                      <img
                        src={assetUrl(cat.coverImage)}
                        alt={cat.coverAlt}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="sm:w-7/12 p-6 sm:p-8 flex flex-col justify-between gap-6">
                      <div className="space-y-2.5">
                        <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#252525]">
                          {cat.name}
                        </h3>
                        <p className="text-sm text-[#4E464A] leading-relaxed">
                          {cat.shortDescription}
                        </p>
                      </div>

                      <div
                        className={`inline-flex items-center gap-2 text-sm font-semibold ${
                          is3D ? "text-[#252525]" : "text-[#923D62]"
                        }`}
                      >
                        <span>Explore Collection</span>
                        <ArrowRight
                          className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                          strokeWidth={1.75}
                        />
                      </div>
                    </div>
                  </Link>
                </FadeIn>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Featured Products with Interactive Tabs */}
      <section
        id="featured-products"
        className="py-14 sm:py-18 bg-[#FFF9F5] border-y border-[#252525]/8"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FeaturedShowcase allProducts={allProducts} totalCount={allProducts.length} />
        </div>
      </section>

      {/* 6. Brand Introduction */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          <FadeIn className="lg:col-span-6 grid grid-cols-2 gap-3.5 sm:gap-4">
            <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-[#F8F0E5]">
              <img
                src={assetUrl("/images/products/3d-creations/lamps-lighting/mountain-peak-lamp-02.webp")}
                alt="Mountain Peak Ambient Lamp on wooden table"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-[#FFEBF2] mt-6 sm:mt-8">
              <img
                src={assetUrl("/images/products/beauty-lifestyle/acne-patches/acne-patches-invisible-in-hand.webp")}
                alt="Lovy Bee Invisible Hydrocolloid Acne Patches"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </FadeIn>

          <FadeIn delay={0.08} className="lg:col-span-6 space-y-5">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#252525] leading-snug">
              Creativity Meets Everyday Living
            </h2>
            <p className="text-base sm:text-lg text-[#4E464A] leading-relaxed">
              At Lovy Bee, creativity meets everyday living. From uniquely crafted 3D creations
              to charming beauty essentials, we bring together products that celebrate
              individuality, functionality and thoughtful design.
            </p>
            <div className="pt-1">
              <Link
                href="/about/"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#252525] text-white text-sm font-semibold hover:bg-[#923D62] transition-colors"
              >
                <span>Know More</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </Link>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* 7. Shop on Your Favourite Marketplace */}
      <section className="py-14 sm:py-20 bg-[#252525] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-tight">
                Discover Here. Shop Where You Love.
              </h2>
              <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-2xl">
                Explore every Lovy Bee creation in detail right here—colour options, lifestyle
                views, and highlights—then jump straight to the matching product listing on Amazon
                or Flipkart, depending on product availability.
              </p>
              <p className="text-xs text-white/60">
                {siteConfig.marketplaces.disclaimer}
              </p>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white/6 border border-white/15 p-6 space-y-2">
                <Compass className="w-5 h-5 text-[#FFB84D]" strokeWidth={1.5} />
                <div className="font-display text-2xl font-semibold">Amazon</div>
                <p className="text-xs text-white/70">
                  Direct product redirects on listed items.
                </p>
              </div>

              <div className="rounded-2xl bg-white/6 border border-white/15 p-6 space-y-2">
                <ShoppingBag className="w-5 h-5 text-[#7CB0FF]" strokeWidth={1.5} />
                <div className="font-display text-2xl font-semibold">Flipkart</div>
                <p className="text-xs text-white/70">
                  Direct product redirects on listed items.
                </p>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* 8. Instagram Showcase */}
      <section className="py-14 sm:py-20 bg-[#FFF1F5]/75">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <FadeIn className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#252525]">
                A Little More Lovy Bee
              </h2>
              <p className="text-sm text-[#5E5459]">
                New drops, print finishes, and daily routines on {siteConfig.social.instagramHandle}
              </p>
            </div>

            <a
              href={siteConfig.social.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#923D62] text-white text-sm font-semibold hover:bg-[#7A3151] transition-colors shrink-0"
            >
              <InstagramIcon className="w-4 h-4" />
              <span>Follow Us on Instagram</span>
            </a>
          </FadeIn>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {instagramGallery.map((tile) => (
              <Link
                key={tile.src}
                href={tile.href}
                className="group aspect-square rounded-2xl overflow-hidden bg-white shadow-sm"
              >
                <img
                  src={assetUrl(tile.src)}
                  alt={tile.alt}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
