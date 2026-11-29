import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { LovyBeeWingMark } from "@/components/BrandIcons";
import { CatalogExplorer } from "@/components/CatalogExplorer";
import { categoryConfigs } from "@/config/categories";
import { assetUrl } from "@/lib/assets";

export function BeautyCollectionView() {
  const category = categoryConfigs["beauty-lifestyle"];

  return (
    <div data-theme="beauty" className="bg-[var(--bg-page)] text-[var(--ink)] min-h-screen">
      {/* Expressive Campaign Split Header (#F5B8D0 Blush + #DAD0F2 Lilac) */}
      <section className="border-b border-[var(--rule)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-6 pb-4">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: category.name },
            ]}
          />
        </div>

        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 border-t border-[var(--rule)]">
          {/* Left Blush Block */}
          <div className="lg:col-span-6 bg-[#F5B8D0] p-6 sm:p-12 lg:p-16 flex flex-col justify-between gap-10">
            <div className="space-y-5">
              <div className="text-[#C52E69]">
                <LovyBeeWingMark className="w-8 h-6" />
              </div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.03em] leading-[0.98] text-[#2B2426]">
                Beauty &amp; Lifestyle
              </h1>
              <p className="text-base sm:text-xl font-medium text-[#2B2426]/90 max-w-lg leading-snug">
                {category.headline}
              </p>
              <p className="text-sm sm:text-base text-[#2B2426]/80 max-w-md leading-relaxed">
                {category.editorialDescription}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              {category.subcategories.map((sub) => (
                <Link
                  key={sub.slug}
                  href={`/beauty-lifestyle/?subcategory=${sub.slug}#beauty-catalogue`}
                  className="px-4 py-2 bg-[#FFF5F7] text-[#2B2426] text-xs sm:text-sm font-semibold rounded-lg border border-[#2B2426]/12 hover:bg-[#C52E69] hover:text-white hover:border-[#C52E69] transition-colors"
                >
                  {sub.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Right Fashion-Editorial Photo Pairing */}
          <div className="lg:col-span-6 bg-[#FFF5F7] p-6 sm:p-10 lg:p-12 grid grid-cols-12 gap-4 items-center">
            <Link
              href="/products/star-heart-hydrocolloid-acne-patches/"
              className="col-span-7 aspect-square rounded-2xl overflow-hidden bg-[#F5B8D0] group"
            >
              <img
                src={assetUrl(
                  "/images/products/beauty-lifestyle/acne-patches/acne-patches-star-heart-lifestyle.webp"
                )}
                alt="Lovy Bee Star and Heart Hydrocolloid Acne Patches worn on cheek"
                className="w-full h-full object-cover transition-transform duration-500 ease-[var(--ease-editorial)] group-hover:scale-[1.03]"
              />
            </Link>

            <div className="col-span-5 space-y-4">
              <Link
                href="/products/butterfly-lip-balm-eyeliner-holder-keychain/"
                className="block aspect-square rounded-2xl overflow-hidden bg-[#DAD0F2] group"
              >
                <img
                  src={assetUrl(
                    "/images/products/beauty-lifestyle/lip-balm-eyeliner-holders/butterfly-lip-balm-eyeliner-keychain.webp"
                  )}
                  alt="Butterfly Lip Balm and Eyeliner Holder Keychain in Purple, Grass Green, and Baby Pink"
                  className="w-full h-full object-cover transition-transform duration-500 ease-[var(--ease-editorial)] group-hover:scale-[1.03]"
                />
              </Link>
              <p className="text-xs sm:text-sm text-[#5D4F55] leading-relaxed">
                36-patch hydrocolloid spot covers paired with reusable PETG carry tubes and
                threaded mini jars.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Playful Asymmetric Story Band (#DAD0F2 Lilac + Mini Keychain Macro Trio) */}
      <section className="border-b border-[var(--rule)] bg-[#DAD0F2]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-display text-2xl sm:text-4xl font-semibold tracking-[-0.02em] text-[#2B2426]">
              Small containers for keys, purses, and carry-ons.
            </h2>
            <p className="text-sm sm:text-base text-[#2B2426]/80 leading-relaxed">
              Threaded screw-top mini stash keychains in pastel lavender butterflies, crimson
              hearts, and hot pink florals—built to keep tiny earrings, tablets, or lip care right
              where you reach.
            </p>
            <Link
              href="/products/butterfly-embossed-mini-storage-keychain-lavender/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#C52E69] underline underline-offset-4 hover:text-[#2B2426]"
            >
              <span>Inspect the mini jars</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>
          </div>

          <div className="lg:col-span-7 grid grid-cols-3 gap-3 sm:gap-5">
            <Link
              href="/products/butterfly-embossed-mini-storage-keychain-lavender/"
              className="aspect-square rounded-xl overflow-hidden bg-white group"
            >
              <img
                src={assetUrl(
                  "/images/products/beauty-lifestyle/mini-storage-keychains/butterfly-mini-storage-keychain-lavender.webp"
                )}
                alt="Pastel lavender Butterfly Embossed Mini Storage Keychain"
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 ease-[var(--ease-editorial)] group-hover:scale-[1.04]"
              />
            </Link>
            <Link
              href="/products/heart-embossed-mini-storage-keychain-red/"
              className="aspect-square rounded-xl overflow-hidden bg-white group translate-y-3 sm:translate-y-4"
            >
              <img
                src={assetUrl(
                  "/images/products/beauty-lifestyle/mini-storage-keychains/heart-mini-storage-keychain-red.webp"
                )}
                alt="Crimson red Heart Embossed Mini Storage Keychain"
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 ease-[var(--ease-editorial)] group-hover:scale-[1.04]"
              />
            </Link>
            <Link
              href="/products/floral-embossed-mini-storage-keychain-pink/"
              className="aspect-square rounded-xl overflow-hidden bg-white group"
            >
              <img
                src={assetUrl(
                  "/images/products/beauty-lifestyle/mini-storage-keychains/floral-mini-storage-keychain-pink.webp"
                )}
                alt="Hot pink Floral Embossed Mini Storage Keychain"
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 ease-[var(--ease-editorial)] group-hover:scale-[1.04]"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* Beauty & Lifestyle Filterable Catalogue */}
      <section
        id="beauty-catalogue"
        className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-18"
      >
        <Suspense
          fallback={
            <div className="h-64 bg-white/70 animate-pulse border border-[var(--rule)]" />
          }
        >
          <CatalogExplorer lockedCategory="beauty-lifestyle" tone="beauty" />
        </Suspense>
      </section>
    </div>
  );
}
