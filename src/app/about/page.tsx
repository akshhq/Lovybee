import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { InstagramIcon, LovyBeeWingMark } from "@/components/BrandIcons";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { orderedCategories } from "@/config/categories";
import { siteConfig } from "@/config/site";
import { assetUrl } from "@/lib/assets";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "About Us",
  description:
    "About Lovy Bee—an independent Indian brand producing 3D-printed lighting, desk accessories, hydrocolloid spot care, and beauty carry keychains.",
  path: "/about/",
});

export default function AboutPage() {
  return (
    <div className="bg-[var(--bg-page)] text-[var(--ink)]">
      {/* Editorial Story Spread */}
      <section className="border-b border-[var(--rule)] py-10 sm:py-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-10">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About Us" }]} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="text-[var(--accent)]">
                <LovyBeeWingMark className="w-8 h-6" />
              </div>
              <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.025em] leading-[1.04] text-[var(--ink)]">
                Small-batch 3D objects and carry-along beauty essentials.
              </h1>
              <p className="text-base text-[var(--ink-muted)] leading-relaxed">
                Lovy Bee brings two practical lines under one roof: sculpted 3D-printed lamps,
                controller stands, and creator mounts on one hand, and 36-count hydrocolloid
                acne patches and PETG lip balm keychains on the other.
              </p>
              <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
                Rather than running a complicated checkout here, this website lets you inspect
                every colour option, silhouette, and pack size clearly before heading to Amazon or
                Flipkart to complete your order.
              </p>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-4 items-end">
              <div className="aspect-[4/5] bg-[#D7CAB7] overflow-hidden">
                <img
                  src={assetUrl("/images/products/3d-creations/lamps-lighting/botanical-leaf-lamp-03.webp")}
                  alt="Botanical Leaf Translucent Table Lamp styled on a wooden desk"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[4/5] bg-[#F3BCD0] overflow-hidden">
                <img
                  src={assetUrl("/images/products/beauty-lifestyle/acne-patches/acne-patches-invisible-box.webp")}
                  alt="Lovy Bee Invisible Protection 36 Acne Patches front box"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Two Collections Split */}
      <section className="border-b border-[var(--rule)] py-14 sm:py-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-8">
          <h2 className="font-display text-2xl sm:text-4xl font-semibold tracking-[-0.02em] text-[var(--ink)]">
            Two collections, one catalogue.
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 border border-[var(--rule)]">
            {orderedCategories.map((cat, idx) => (
              <div
                key={cat.slug}
                className={`p-6 sm:p-10 flex flex-col justify-between gap-6 ${
                  idx === 0
                    ? "bg-[#FFF5F7] border-b md:border-b-0 md:border-r border-[var(--rule)]"
                    : "bg-[#F4F0E7]"
                }`}
              >
                <div className="space-y-3">
                  <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--ink)]">
                    {cat.name}
                  </h3>
                  <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
                    {cat.editorialDescription}
                  </p>
                </div>

                <Link
                  href={cat.href}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--ink)] underline underline-offset-4 hover:text-[var(--accent)]"
                >
                  <span>Visit {cat.name}</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Instagram Footer Lead */}
      <section className="py-14 sm:py-20 bg-[#F0E1A3]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-display text-2xl sm:text-4xl font-semibold text-[#2B2426]">
              Follow new releases on {siteConfig.social.instagramHandle}
            </h2>
            <p className="text-sm sm:text-base text-[#2B2426]/80">
              See upcoming colourways, print finishes, and marketplace restocks directly on Instagram.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={siteConfig.social.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#2B2426] text-white text-sm font-semibold hover:bg-[#C52E69] transition-colors"
            >
              <InstagramIcon className="w-4 h-4" />
              <span>Follow on Instagram</span>
            </a>
            <Link
              href="/shop/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--lb-paper)] text-[#2B2426] text-sm font-semibold hover:bg-white transition-colors"
            >
              <span>Shop All</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
