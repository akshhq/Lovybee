import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Layers,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { InstagramIcon } from "@/components/BrandIcons";
import Link from "next/link";
import { FadeIn, HeroEntrance } from "@/components/MotionPrimitives";
import { ProductGrid } from "@/components/ProductGrid";
import { orderedCategories } from "@/config/categories";
import { siteConfig } from "@/config/site";
import { assetUrl } from "@/lib/assets";
import { getFeaturedProducts, getVisibleProducts } from "@/lib/catalog";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Lovy Bee — Little Things. Lovely Living.",
  description: siteConfig.brand.shortDescription,
  path: "/",
});

const whyLovyBeePillars = [
  {
    icon: Sparkles,
    title: "Creative & Thoughtful Designs",
    description:
      "Every piece starts with character—from sculpted botanical light shades to playful heart and butterfly motifs.",
  },
  {
    icon: Layers,
    title: "Unique Product Collections",
    description:
      "Two distinct worlds under one roof: tactile 3D-printed creations alongside everyday beauty & lifestyle staples.",
  },
  {
    icon: CheckCircle2,
    title: "Everyday Functionality",
    description:
      "Built for real desks, consoles, nightstands, and handbags—combining charm with daily practicality.",
  },
  {
    icon: ShoppingBag,
    title: "Convenient Marketplace Shopping",
    description:
      "Browse freely here, then complete your purchase smoothly on Amazon or Flipkart where listed.",
  },
];

const instagramGallery = [
  {
    src: "/images/products/beauty-lifestyle/acne-patches/acne-patches-star-heart-lifestyle.webp",
    alt: "Lovy Bee Star & Heart Hydrocolloid Acne Patches",
    caption: "Star & Heart Spot Care",
    href: "/products/star-heart-hydrocolloid-acne-patches/",
  },
  {
    src: "/images/products/3d-creations/lamps-lighting/botanical-leaf-lamp-02.webp",
    alt: "Botanical Leaf Translucent Table Lamp",
    caption: "Botanical Leaf Lamp",
    href: "/products/botanical-leaf-translucent-table-lamp/",
  },
  {
    src: "/images/products/beauty-lifestyle/lip-balm-eyeliner-holders/butterfly-lip-balm-eyeliner-keychain.webp",
    alt: "Butterfly Lip Balm and Eyeliner Holder Keychain",
    caption: "Butterfly Bag Charms",
    href: "/products/butterfly-lip-balm-eyeliner-holder-keychain/",
  },
  {
    src: "/images/products/3d-creations/gaming-accessories/ps5-dual-controller-stand-controllers-desk.webp",
    alt: "PS5 Dual Controller Stand on desk",
    caption: "DualSense Desk Dock",
    href: "/products/ps5-dual-controller-stand/",
  },
  {
    src: "/images/products/3d-creations/lamps-lighting/mountain-peak-lamp-02.webp",
    alt: "Mountain Peak Ambient Lamp warm glow",
    caption: "Mountain Peak Light",
    href: "/products/mountain-peak-ambient-lamp/",
  },
  {
    src: "/images/products/3d-creations/functional-accessories/mini-mic-flag-cube-lifestyle.webp",
    alt: "Creator Mini Mic Flag Cube in use",
    caption: "Creator Mic Flag",
    href: "/products/creator-mini-mic-flag-cube/",
  },
];

export default function HomePage() {
  const featuredProducts = getFeaturedProducts(8);
  const totalCount = getVisibleProducts().length;

  return (
    <div className="bg-[var(--bg-page)]">
      {/* 1. Editorial Hero Section */}
      <section className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-gradient-to-b from-[#FFF1F5] via-[#FFF6F9] to-[#FFF9F5]">
        {/* Organic soft backdrop shapes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#E8DDF8]/60 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 w-80 h-80 rounded-full bg-[#E89AB5]/25 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <HeroEntrance className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-[#E89AB5]/40 text-xs font-semibold text-[#923D62] shadow-sm">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{totalCount} Curated Designs &bull; 3D Creations &amp; Beauty</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[#252525] leading-[1.08]">
                Little Things. <span className="text-[#923D62]">Lovely Living.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#4E464A] leading-relaxed max-w-xl">
                Discover thoughtfully designed 3D creations, charming accessories and everyday
                essentials made to add a little more joy to your life.
              </p>

              <div className="flex flex-col sm:flex-row gap-3.5 pt-1">
                <Link
                  href="/shop/"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#923D62] text-white text-sm font-semibold hover:bg-[#7A3151] transition-colors shadow-sm"
                >
                  <span>Explore Collection</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#featured-products"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white text-[#252525] border border-[#252525]/15 text-sm font-semibold hover:border-[#923D62] hover:text-[#923D62] transition-colors"
                >
                  <span>Discover Our Products</span>
                </a>
              </div>
            </HeroEntrance>

            {/* Editorial Product Collage using supplied Lovy Bee photography */}
            <HeroEntrance delay={0.1} className="lg:col-span-6">
              <div className="grid grid-cols-12 gap-3 sm:gap-4 items-stretch">
                <Link
                  href="/products/botanical-leaf-translucent-table-lamp/"
                  className="col-span-7 relative aspect-[4/5] rounded-3xl overflow-hidden bg-[#F5EFEA] border border-white shadow-[var(--shadow-card)] group"
                >
                  <img
                    src={assetUrl("/images/products/3d-creations/lamps-lighting/botanical-leaf-lamp-02.webp")}
                    alt="Lovy Bee Botanical Leaf Translucent Table Lamp"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm text-xs font-semibold text-[#252525]">
                    3D Creations
                  </span>
                </Link>

                <div className="col-span-5 flex flex-col gap-3 sm:gap-4">
                  <Link
                    href="/products/star-heart-hydrocolloid-acne-patches/"
                    className="relative flex-1 min-h-[140px] rounded-3xl overflow-hidden bg-[#FFF1F5] border border-white shadow-[var(--shadow-card)] group"
                  >
                    <img
                      src={assetUrl("/images/products/beauty-lifestyle/acne-patches/acne-patches-star-heart-lifestyle.webp")}
                      alt="Lovy Bee Star and Heart Acne Patches"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-full bg-[#923D62]/90 text-[11px] font-semibold text-white">
                      Beauty
                    </span>
                  </Link>

                  <Link
                    href="/products/ps5-dual-controller-stand/"
                    className="relative flex-1 min-h-[140px] rounded-3xl overflow-hidden bg-[#F3ECE4] border border-white shadow-[var(--shadow-card)] group"
                  >
                    <img
                      src={assetUrl("/images/products/3d-creations/gaming-accessories/ps5-dual-controller-stand-controllers-studio.webp")}
                      alt="Lovy Bee PS5 Dual Controller Stand"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-full bg-[#252525]/85 text-[11px] font-semibold text-white">
                      Desk &amp; Gaming
                    </span>
                  </Link>
                </div>
              </div>
            </HeroEntrance>
          </div>
        </div>
      </section>

      {/* 2. Shop by Collection */}
      <section className="py-14 sm:py-20 bg-[#FFF9F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
          <FadeIn className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#923D62]">
              Two Distinct Worlds
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#252525]">
              Shop by Collection
            </h2>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {orderedCategories.map((cat, idx) => {
              const is3D = cat.slug === "3d-creations";
              return (
                <FadeIn key={cat.slug} delay={idx * 0.08}>
                  <Link
                    href={cat.href}
                    className={`group flex flex-col sm:flex-row items-stretch rounded-3xl overflow-hidden border transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-card)] ${
                      is3D
                        ? "bg-[#F5EFEA] border-[#252525]/10"
                        : "bg-[#FFF1F5] border-[#E89AB5]/40"
                    }`}
                  >
                    <div className="sm:w-5/12 aspect-[4/3] sm:aspect-auto overflow-hidden">
                      <img
                        src={assetUrl(cat.coverImage)}
                        alt={cat.coverAlt}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="sm:w-7/12 p-6 sm:p-8 flex flex-col justify-between gap-5">
                      <div className="space-y-2.5">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider ${
                            is3D
                              ? "bg-[#252525] text-[#FFF9F5]"
                              : "bg-[#E8DDF8] text-[#923D62]"
                          }`}
                        >
                          {cat.eyebrow}
                        </span>
                        <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#252525]">
                          {cat.name}
                        </h3>
                        <p className="text-sm text-[#4E464A] leading-relaxed">
                          {cat.shortDescription}
                        </p>
                      </div>

                      <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#923D62] group-hover:gap-3 transition-all">
                        <span>Explore Collection</span>
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </div>
                  </Link>
                </FadeIn>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Featured Products */}
      <section id="featured-products" className="py-14 sm:py-20 bg-[#FFF1F5]/55 border-y border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
          <FadeIn className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#923D62]">
                Curated Favourites
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#252525]">
                Featured Products
              </h2>
            </div>

            <Link
              href="/shop/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#923D62] hover:underline underline-offset-4"
            >
              <span>Browse All {totalCount} Products</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </FadeIn>

          <ProductGrid products={featuredProducts} />
        </div>
      </section>

      {/* 4. Brand Introduction */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn className="rounded-3xl bg-gradient-to-br from-[#FFF1F5] via-[#FFF9F5] to-[#E8DDF8]/50 border border-[#E89AB5]/35 p-7 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4 flex justify-center">
              <img
                src={assetUrl(siteConfig.brand.logo.src)}
                alt={siteConfig.brand.logo.alt}
                loading="lazy"
                className="w-44 h-44 sm:w-56 sm:h-56 rounded-full object-cover shadow-[var(--shadow-card)] ring-4 ring-white"
              />
            </div>

            <div className="lg:col-span-8 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#923D62]">
                Meet Lovy Bee
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#252525] leading-snug">
                Creativity Meets Everyday Living
              </h2>
              <p className="text-base sm:text-lg text-[#4E464A] leading-relaxed">
                At Lovy Bee, creativity meets everyday living. From uniquely crafted 3D creations
                to charming beauty essentials, we bring together products that celebrate
                individuality, functionality and thoughtful design.
              </p>
              <div>
                <Link
                  href="/about/"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#252525] text-white text-sm font-semibold hover:bg-[#923D62] transition-colors"
                >
                  <span>Know More</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* 5. Why Lovy Bee */}
      <section className="py-14 sm:py-20 bg-[#FFF9F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <FadeIn className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#923D62]">
              Designed Around You
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#252525]">
              Why Lovy Bee
            </h2>
          </FadeIn>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {whyLovyBeePillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <FadeIn key={pillar.title} delay={idx * 0.06}>
                  <div className="h-full rounded-3xl bg-white border border-[var(--border-subtle)] p-6 space-y-3 shadow-[var(--shadow-soft)]">
                    <div className="w-11 h-11 rounded-2xl bg-[#FFF1F5] text-[#923D62] flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[#252525]">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-[#5E5459] leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </FadeIn>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Shop on Your Favourite Marketplace */}
      <section className="py-14 sm:py-20 bg-[#252525] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-[#E89AB5]">
                <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Trusted External Marketplaces</span>
              </div>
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
              <div className="rounded-3xl bg-white/8 border border-white/15 p-6 flex flex-col justify-between gap-4">
                <span className="inline-flex w-fit px-3 py-1 rounded-full bg-[#FF9900]/20 text-[#FFB84D] text-xs font-semibold">
                  Marketplace Partner
                </span>
                <div>
                  <div className="font-display text-2xl font-semibold">Amazon</div>
                  <p className="text-xs text-white/70 mt-1">
                    Direct links on eligible product pages.
                  </p>
                </div>
              </div>

              <div className="rounded-3xl bg-white/8 border border-white/15 p-6 flex flex-col justify-between gap-4">
                <span className="inline-flex w-fit px-3 py-1 rounded-full bg-[#2874F0]/25 text-[#7CB0FF] text-xs font-semibold">
                  Marketplace Partner
                </span>
                <div>
                  <div className="font-display text-2xl font-semibold">Flipkart</div>
                  <p className="text-xs text-white/70 mt-1">
                    Direct links on eligible product pages.
                  </p>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* 7. Instagram Showcase */}
      <section className="py-14 sm:py-20 bg-[#FFF1F5]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
          <FadeIn className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#923D62]">
                {siteConfig.social.instagramHandle}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#252525]">
                A Little More Lovy Bee
              </h2>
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

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
            {instagramGallery.map((tile) => (
              <Link
                key={tile.src}
                href={tile.href}
                className="group relative aspect-square rounded-2xl overflow-hidden bg-white border border-[#E89AB5]/30 shadow-sm"
              >
                <img
                  src={assetUrl(tile.src)}
                  alt={tile.alt}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/70 via-black/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-[11px] font-medium text-white line-clamp-1">
                    {tile.caption}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
