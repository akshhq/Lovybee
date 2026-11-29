import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { InstagramIcon, LovyBeeWingMark } from "@/components/BrandIcons";
import { ProductCard } from "@/components/ProductCard";
import { siteConfig } from "@/config/site";
import { assetUrl } from "@/lib/assets";
import { getProductBySlug } from "@/lib/catalog";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Lovy Bee — The Lovy Bee Edit",
  description: siteConfig.brand.shortDescription,
  path: "/",
});

const editSlugs = [
  "mountain-peak-ambient-lamp",
  "star-heart-hydrocolloid-acne-patches",
  "spiral-swirl-3d-printed-lamp",
  "butterfly-lip-balm-eyeliner-holder-keychain",
  "playstation-symbols-controller-stand",
  "butterfly-embossed-mini-storage-keychain-lavender",
];

const instagramTiles = [
  {
    src: "/images/products/beauty-lifestyle/acne-patches/acne-patches-invisible-box.webp",
    alt: "Lovy Bee Invisible Protection 36 Hydrocolloid Acne Patches box",
    href: "/products/invisible-circle-hydrocolloid-acne-patches/",
  },
  {
    src: "/images/products/beauty-lifestyle/mini-storage-keychains/floral-mini-storage-keychain-pink.webp",
    alt: "Hot pink Floral Embossed Mini Storage Keychain",
    href: "/products/floral-embossed-mini-storage-keychain-pink/",
  },
  {
    src: "/images/products/3d-creations/functional-accessories/mini-mic-flag-cube-lifestyle.webp",
    alt: "Lovy Bee Mini Mic Flag Cube used during an outdoor interview",
    href: "/products/creator-mini-mic-flag-cube/",
  },
  {
    src: "/images/products/3d-creations/lamps-lighting/botanical-leaf-lamp-03.webp",
    alt: "Botanical Leaf Translucent Table Lamp styled on desk",
    href: "/products/botanical-leaf-translucent-table-lamp/",
  },
  {
    src: "/images/products/beauty-lifestyle/mini-storage-keychains/heart-mini-storage-keychain-red.webp",
    alt: "Crimson red Heart Embossed Mini Storage Keychain",
    href: "/products/heart-embossed-mini-storage-keychain-red/",
  },
];

export default function HomePage() {
  const latestEdit = editSlugs
    .map((slug) => getProductBySlug(slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="bg-[var(--lb-paper)] text-[var(--lb-ink)]">
      {/* 1. Static Editorial Campaign Hero — "Objects of everyday affection." */}
      <section className="border-b border-[var(--rule)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-10 sm:pt-14 pb-8 sm:pb-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="flex items-center gap-3 text-[var(--lb-berry)]">
                <LovyBeeWingMark className="w-7 h-5" />
                <span className="font-display text-sm font-medium text-[var(--lb-ink-muted)]">
                  The Lovy Bee Edit
                </span>
              </div>
              <h1 className="font-display text-[2.65rem] sm:text-6xl lg:text-[4.5rem] font-semibold tracking-[-0.03em] leading-[0.98] text-[var(--lb-ink)]">
                Objects of everyday affection.
              </h1>
            </div>

            <p className="text-sm sm:text-base text-[var(--lb-ink-muted)] leading-relaxed max-w-sm">
              Two worlds under one roof: carry-along spot care and beauty keychains beside
              small-batch 3D-printed lighting and desk objects.
            </p>
          </div>
        </div>

        {/* Two Interconnected Collection Entrances Integrated Directly Into Hero */}
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pb-10 sm:pb-16">
          <div className="grid grid-cols-1 md:grid-cols-2 border border-[var(--rule)]">
            {/* Left World: For you — Beauty & Lifestyle */}
            <Link
              href="/beauty-lifestyle/"
              className="group relative flex flex-col justify-between bg-[#F3BCD0] p-6 sm:p-10 border-b md:border-b-0 md:border-r border-[var(--rule)] overflow-hidden"
            >
              <div className="aspect-square w-full overflow-hidden bg-[#FFF5F7] mb-7">
                <img
                  src={assetUrl(
                    "/images/products/beauty-lifestyle/acne-patches/acne-patches-invisible-in-hand.webp"
                  )}
                  alt="Lovy Bee Invisible Protection Hydrocolloid Acne Patches pouch held in hand"
                  className="w-full h-full object-cover transition-transform duration-700 ease-[var(--ease-editorial)] group-hover:scale-[1.03]"
                />
              </div>

              <div className="flex items-end justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-[#2B2426]/75">For you</p>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#2B2426]">
                    Beauty &amp; Lifestyle
                  </h2>
                  <p className="text-xs sm:text-sm text-[#2B2426]/80">
                    Hydrocolloid spot patches &amp; PETG carry keychains
                  </p>
                </div>

                <span className="inline-flex items-center justify-center w-10 h-10 bg-[#2B2426] text-white shrink-0 transition-transform duration-300 group-hover:translate-x-1">
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </span>
              </div>
            </Link>

            {/* Right World: For your space — 3D Creations */}
            <Link
              href="/3d-creations/"
              className="group relative flex flex-col justify-between bg-[#D7CAB7] p-6 sm:p-10 overflow-hidden"
            >
              <div className="aspect-square w-full overflow-hidden bg-[#F4F0E7] mb-7">
                <img
                  src={assetUrl(
                    "/images/products/3d-creations/lamps-lighting/botanical-leaf-lamp-02.webp"
                  )}
                  alt="Botanical Leaf Translucent 3D-printed table lamp glowing warmly"
                  className="w-full h-full object-cover transition-transform duration-700 ease-[var(--ease-editorial)] group-hover:scale-[1.03]"
                />
              </div>

              <div className="flex items-end justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-[#292923]/75">For your space</p>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#292923]">
                    3D Creations
                  </h2>
                  <p className="text-xs sm:text-sm text-[#292923]/80">
                    Sculpted table lamps, controller docks &amp; wall clocks
                  </p>
                </div>

                <span className="inline-flex items-center justify-center w-10 h-10 bg-[#292923] text-[#F4F0E7] shrink-0 transition-transform duration-300 group-hover:translate-x-1">
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Featured Product Edit — "The latest edit." */}
      <section className="py-16 sm:py-24 border-b border-[var(--rule)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-10 sm:space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--rule)] pb-5">
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.02em] text-[var(--lb-ink)]">
              The latest edit.
            </h2>
            <Link
              href="/shop/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--lb-ink)] underline underline-offset-4 hover:text-[var(--lb-berry)] transition-colors"
            >
              <span>Browse full catalogue</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-10 sm:gap-x-8 sm:gap-y-14">
            {latestEdit.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 3. Beauty & Lifestyle Editorial Feature (Solid Blush & Lilac Blocks) */}
      <section className="bg-[#FFF5F7] border-b border-[var(--rule)]">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 p-6 sm:p-12 lg:p-16 flex flex-col justify-between gap-8 bg-[#F5B8D0]">
            <div className="space-y-4">
              <span className="text-xs font-semibold text-[#2B2426]/75">
                Beauty &amp; Lifestyle
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.025em] leading-[1.04] text-[#2B2426]">
                Keep your lip balm clipped to your keys or bag.
              </h2>
              <p className="text-sm sm:text-base text-[#2B2426]/85 leading-relaxed max-w-md">
                Twist-lock PETG lip balm &amp; eyeliner keychains alongside 36-pack hydrocolloid
                Star &amp; Heart and Invisible Circle spot covers.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/beauty-lifestyle/"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#C52E69] text-white text-sm font-semibold hover:bg-[#A62256] transition-colors"
                >
                  <span>Explore Beauty &amp; Lifestyle</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </Link>
                <Link
                  href="/shop/?category=beauty-lifestyle&subcategory=acne-patches"
                  className="inline-flex items-center px-5 py-3 bg-[#FFF5F7] text-[#2B2426] text-sm font-semibold hover:bg-white transition-colors"
                >
                  <span>Acne Patches</span>
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2">
            <Link
              href="/products/heart-lip-balm-eyeliner-holder-keychain/"
              className="group relative aspect-square overflow-hidden border-b sm:border-b-0 sm:border-r border-[var(--rule)]"
            >
              <img
                src={assetUrl(
                  "/images/products/beauty-lifestyle/lip-balm-eyeliner-holders/heart-lip-balm-eyeliner-keychain.webp"
                )}
                alt="Heart Lip Balm and Eyeliner Holder Keychain in Purple, Red, and Baby Pink"
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 ease-[var(--ease-editorial)] group-hover:scale-[1.02]"
              />
            </Link>
            <Link
              href="/products/star-heart-hydrocolloid-acne-patches/"
              className="group relative aspect-square overflow-hidden bg-[#DAD0F2]"
            >
              <img
                src={assetUrl(
                  "/images/products/beauty-lifestyle/acne-patches/acne-patches-star-heart-shapes.webp"
                )}
                alt="Close-up of 10mm Star and 12mm Heart hydrocolloid acne patches"
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 ease-[var(--ease-editorial)] group-hover:scale-[1.02]"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. 3D Creations Editorial Feature (Distinct Architectural Composition) */}
      <section className="bg-[#F4F0E7] border-b border-[var(--rule)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-16 sm:py-24 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7">
              <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.025em] leading-[1.04] text-[#292923]">
                A warm glow for your desk or bedside.
              </h2>
            </div>
            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-start gap-4">
              <p className="text-sm sm:text-base text-[#58574E] leading-relaxed">
                Ribbed translucent lamps, vertical PS5 controller docks, and matte-textured wall
                pieces designed around physical form and surface grain.
              </p>
              <Link
                href="/3d-creations/"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#292923] text-[#F4F0E7] text-sm font-semibold hover:bg-[#414037] transition-colors"
              >
                <span>Open 3D Creations</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
            <Link
              href="/products/spiral-swirl-3d-printed-lamp/"
              className="md:col-span-7 aspect-[16/10] overflow-hidden bg-[#D7CAB7] group"
            >
              <img
                src={assetUrl(
                  "/images/products/3d-creations/lamps-lighting/spiral-swirl-lamp-variants.webp"
                )}
                alt="Spiral Swirl 3D-Printed Lamp in Translucent, Blue, and White"
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 ease-[var(--ease-editorial)] group-hover:scale-[1.02]"
              />
            </Link>

            <div className="md:col-span-5 grid grid-cols-2 md:grid-cols-1 gap-5">
              <Link
                href="/products/ps5-dual-controller-stand/"
                className="aspect-[4/3] md:aspect-[16/9] overflow-hidden bg-[#D7CAB7] group"
              >
                <img
                  src={assetUrl(
                    "/images/products/3d-creations/gaming-accessories/ps5-dual-controller-stand-controllers-desk.webp"
                  )}
                  alt="PS5 Dual Controller Stand on a wooden gaming desk"
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 ease-[var(--ease-editorial)] group-hover:scale-[1.02]"
                />
              </Link>

              <Link
                href="/products/motorsport-m-series-wall-clock/"
                className="aspect-[4/3] md:aspect-[16/9] overflow-hidden bg-[#292923] group"
              >
                <img
                  src={assetUrl(
                    "/images/products/3d-creations/home-decor/motorsport-wall-clock-02.webp"
                  )}
                  alt="Motorsport M-Series Silhouette Wall Clock surface texture"
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 ease-[var(--ease-editorial)] group-hover:scale-[1.02]"
                />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Short Brand Note + Curated Instagram Strip + Concise Marketplace Notice */}
      <section className="bg-[var(--lb-paper)] py-16 sm:py-24">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start border-b border-[var(--rule)] pb-10">
            <div className="lg:col-span-6 space-y-3">
              <h2 className="font-display text-2xl sm:text-4xl font-semibold tracking-[-0.02em] text-[var(--lb-ink)]">
                About Lovy Bee
              </h2>
              <p className="text-sm sm:text-base text-[var(--lb-ink-muted)] leading-relaxed max-w-xl">
                Lovy Bee is an independent Indian brand producing small-batch 3D-printed lighting
                and desk accessories alongside hydrocolloid spot care and carry-on beauty holders.
              </p>
              <Link
                href="/about/"
                className="inline-block pt-1 text-sm font-semibold text-[var(--lb-ink)] underline underline-offset-4 hover:text-[var(--lb-berry)]"
              >
                Read more about us
              </Link>
            </div>

            <div className="lg:col-span-6 lg:border-l lg:border-[var(--rule)] lg:pl-10 space-y-3">
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-[var(--lb-ink)]">
                Buying via Amazon &amp; Flipkart
              </h3>
              <p className="text-sm text-[var(--lb-ink-muted)] leading-relaxed">
                This site is Lovy Bee&apos;s official product catalogue. Each item links straight
                to its verified Amazon or Flipkart page as listings go live—never a cart or middle
                checkout.
              </p>
              <p className="text-xs text-[var(--lb-ink-muted)]">
                {siteConfig.marketplaces.disclaimer}
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[var(--lb-ink)]">
                From {siteConfig.social.instagramHandle}
              </h2>
              <a
                href={siteConfig.social.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--lb-ink)] underline underline-offset-4 hover:text-[var(--lb-berry)]"
              >
                <InstagramIcon className="w-4 h-4" />
                <span>Follow on Instagram</span>
              </a>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-5">
              {instagramTiles.map((tile) => (
                <Link
                  key={tile.src}
                  href={tile.href}
                  className="group aspect-square overflow-hidden bg-[var(--lb-cream)]"
                >
                  <img
                    src={assetUrl(tile.src)}
                    alt={tile.alt}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 ease-[var(--ease-editorial)] group-hover:scale-[1.03]"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
