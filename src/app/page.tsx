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
import { FadeIn, HeroEntrance } from "@/components/MotionPrimitives";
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
    tone: "bg-[#F4EFE9]",
  },
  {
    label: "Acne Patches",
    href: "/shop/?category=beauty-lifestyle&subcategory=acne-patches",
    image: "/images/products/beauty-lifestyle/acne-patches/acne-patches-star-heart-lifestyle.webp",
    alt: "Hydrocolloid acne patches",
    tone: "bg-[#FDF3F7]",
  },
  {
    label: "Gaming Stands",
    href: "/shop/?category=3d-creations&subcategory=gaming-accessories",
    image: "/images/products/3d-creations/gaming-accessories/ps5-dual-controller-stand-controllers-studio.webp",
    alt: "PS5 controller desk stands",
    tone: "bg-[#F4EFE9]",
  },
  {
    label: "Lip Balm Holders",
    href: "/shop/?category=beauty-lifestyle&subcategory=lip-balm-eyeliner-holders",
    image: "/images/products/beauty-lifestyle/lip-balm-eyeliner-holders/butterfly-lip-balm-eyeliner-keychain.webp",
    alt: "Butterfly lip balm and eyeliner holder keychains",
    tone: "bg-[#FDF3F7]",
  },
  {
    label: "Mini Jars",
    href: "/shop/?category=beauty-lifestyle&subcategory=keychains",
    image: "/images/products/beauty-lifestyle/mini-storage-keychains/butterfly-mini-storage-keychain-lavender.webp",
    alt: "Embossed mini storage keychains",
    tone: "bg-[#F6F0FC]",
  },
  {
    label: "Home Décor",
    href: "/shop/?category=3d-creations&subcategory=home-decor",
    image: "/images/products/3d-creations/home-decor/motorsport-wall-clock-01.webp",
    alt: "3D-printed wall clock decor",
    tone: "bg-[#F4EFE9]",
  },
  {
    label: "Creator & Utility",
    href: "/shop/?category=3d-creations&subcategory=functional-accessories",
    image: "/images/products/3d-creations/functional-accessories/mini-mic-flag-cube-lifestyle.webp",
    alt: "Creator mini mic flag cube",
    tone: "bg-[#F4EFE9]",
  },
];

const whyLovyBeePillars = [
  {
    icon: Palette,
    title: "Creative & Thoughtful Designs",
    description:
      "Sculpted botanical light shades, playful heart motifs, and tactile finishes designed with personality.",
  },
  {
    icon: Layers,
    title: "Unique Product Collections",
    description:
      "Expressive 3D-printed creations alongside charming skincare and carry-along beauty accessories.",
  },
  {
    icon: CheckCircle2,
    title: "Everyday Functionality",
    description:
      "Sized and shaped for real nightstands, gaming desks, creator setups, and everyday bags.",
  },
  {
    icon: ShoppingBag,
    title: "Convenient Marketplace Shopping",
    description:
      "Discover the full range here and complete your order smoothly on Amazon or Flipkart where listed.",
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
    <div className="bg-[#FFF9F5]">
      {/* 1. Editorial D2C Hero */}
      <section className="border-b border-[#252525]/8 bg-gradient-to-br from-[#FFF1F5] via-[#FFF8F6] to-[#F7F0FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <HeroEntrance className="lg:col-span-6 space-y-6">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-semibold tracking-tight text-[#252525] leading-[1.06]">
                Little Things. <span className="text-[#923D62]">Lovely Living.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#4E464A] leading-relaxed max-w-xl">
                Discover thoughtfully designed 3D creations, charming accessories and everyday
                essentials made to add a little more joy to your life.
              </p>

              <div className="flex flex-col sm:flex-row gap-3.5 pt-1">
                <Link
                  href="/shop/"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#923D62] text-white text-sm font-semibold hover:bg-[#7A3151] transition-colors shadow-sm"
                >
                  <span>Explore Collection</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </Link>
                <a
                  href="#featured-products"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white text-[#252525] border border-[#252525]/15 text-sm font-semibold hover:border-[#923D62] hover:text-[#923D62] transition-colors"
                >
                  <span>Discover Our Products</span>
                </a>
              </div>
            </HeroEntrance>

            {/* Uncluttered Editorial 3-Image Grid */}
            <HeroEntrance delay={0.08} className="lg:col-span-6">
              <div className="grid grid-cols-12 gap-3 sm:gap-4 items-stretch">
                <Link
                  href="/products/botanical-leaf-translucent-table-lamp/"
                  className="col-span-7 aspect-[4/5] rounded-2xl overflow-hidden bg-[#F4EFE9] shadow-[var(--shadow-card)] group"
                >
                  <img
                    src={assetUrl("/images/products/3d-creations/lamps-lighting/botanical-leaf-lamp-02.webp")}
                    alt="Lovy Bee Botanical Leaf Translucent Table Lamp"
                    className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                  />
                </Link>

                <div className="col-span-5 flex flex-col gap-3 sm:gap-4">
                  <Link
                    href="/products/star-heart-hydrocolloid-acne-patches/"
                    className="flex-1 min-h-[140px] rounded-2xl overflow-hidden bg-[#FDF3F7] shadow-[var(--shadow-card)] group"
                  >
                    <img
                      src={assetUrl("/images/products/beauty-lifestyle/acne-patches/acne-patches-star-heart-lifestyle.webp")}
                      alt="Lovy Bee Star and Heart Acne Patches"
                      className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                    />
                  </Link>

                  <Link
                    href="/products/ps5-dual-controller-stand/"
                    className="flex-1 min-h-[140px] rounded-2xl overflow-hidden bg-[#F4EFE9] shadow-[var(--shadow-card)] group"
                  >
                    <img
                      src={assetUrl("/images/products/3d-creations/gaming-accessories/ps5-dual-controller-stand-controllers-studio.webp")}
                      alt="Lovy Bee PS5 Dual Controller Stand"
                      className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                    />
                  </Link>
                </div>
              </div>
            </HeroEntrance>
          </div>
        </div>
      </section>

      {/* 2. Quick Category Strip (Dot & Key / Plum pattern) */}
      <section className="py-8 sm:py-10 bg-white border-b border-[#252525]/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-5">
            {categoryStrip.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="group flex flex-col items-center text-center gap-2.5"
              >
                <div
                  className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden ${item.tone} border border-[#252525]/8 transition-transform duration-300 group-hover:-translate-y-0.5`}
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

      {/* 3. Shop by Collection */}
      <section className="py-14 sm:py-20 bg-[#FFF9F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <FadeIn className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#252525]">
              Shop by Collection
            </h2>
            <p className="text-sm text-[#5E5459] max-w-md">
              Two tailored aesthetics under one brand—warm tactile craftsmanship and playful daily beauty.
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
                        ? "bg-[#F3ECE4] border-[#252525]/10"
                        : "bg-[#FFF1F5] border-[#E89AB5]/40"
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

      {/* 4. Featured Products with Interactive Tabs */}
      <section
        id="featured-products"
        className="py-14 sm:py-20 bg-[#FFF1F5]/55 border-y border-[#252525]/8"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FeaturedShowcase allProducts={allProducts} totalCount={allProducts.length} />
        </div>
      </section>

      {/* 5. Brand Introduction */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          <FadeIn className="lg:col-span-6 grid grid-cols-2 gap-3.5 sm:gap-4">
            <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-[#F4EFE9]">
              <img
                src={assetUrl("/images/products/3d-creations/lamps-lighting/mountain-peak-lamp-02.webp")}
                alt="Mountain Peak Ambient Lamp on wooden table"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-[#FDF3F7] mt-6 sm:mt-8">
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

      {/* 6. Why Lovy Bee (Minimalist hairline-divided strip, no boxed card grid) */}
      <section className="py-14 sm:py-16 bg-[#FFF9F5] border-t border-[#252525]/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <FadeIn>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#252525]">
              Why Lovy Bee
            </h2>
          </FadeIn>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#252525]/10 border-y border-[#252525]/10">
            {whyLovyBeePillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="py-6 sm:px-6 first:sm:pl-0 last:sm:pr-0 space-y-2.5"
                >
                  <Icon
                    className="w-5 h-5 text-[#923D62]"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <h3 className="font-display text-lg font-semibold text-[#252525]">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-[#5E5459] leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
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
