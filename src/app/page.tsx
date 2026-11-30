import { ArrowDown, ArrowRight, ArrowUpRight } from "@/components/BrandIcons";
import Link from "next/link";
import { DataGraphics, StatStrip } from "@/components/DataGraphics";
import { Reveal } from "@/components/MotionPrimitives";
import { orderedCategories } from "@/config/categories";
import { siteConfig } from "@/config/site";
import { assetUrl } from "@/lib/assets";
import {
  countByCategory,
  getProductBySlug,
  getProductNumber,
  getVisibleProducts,
} from "@/lib/catalog";
import { buildPageMetadata } from "@/lib/seo";
import type { Product } from "@/types/catalog";

export const metadata = buildPageMetadata({
  title: "Lovy Bee — Little Things. Lovely Living.",
  description: siteConfig.brand.shortDescription,
  path: "/",
});

const heroSlugs = {
  lead: "botanical-leaf-translucent-table-lamp",
  accent: "embossed-mini-storage-keychain",
};

const wallSlugs = [
  "mountain-peak-ambient-lamp",
  "star-heart-hydrocolloid-acne-patches",
  "motorsport-m-series-wall-clock",
  "butterfly-lip-balm-eyeliner-holder-keychain",
  "spiral-swirl-3d-printed-lamp",
  "playstation-symbols-controller-stand",
  "creator-mini-mic-flag-cube",
];

function pick(slugs: string[]): Product[] {
  return slugs.map((s) => getProductBySlug(s)).filter((p): p is Product => Boolean(p));
}

export default function HomePage() {
  const total = getVisibleProducts().length;
  const lead = getProductBySlug(heroSlugs.lead);
  const accent = getProductBySlug(heroSlugs.accent);
  const wall = pick(wallSlugs);
  const [featuredWall, ...restWall] = wall;

  return (
    <>
      {/* Editorial Split Hero with Desktop Z-Axis Cascade */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-[88rem] items-center gap-12 px-4 pb-20 pt-10 sm:px-8 lg:min-h-[calc(100dvh-6rem)] lg:grid-cols-12 lg:gap-10 lg:pb-24 lg:pt-12">
          <div className="relative z-10 min-w-0 lg:col-span-6">
            <span className="eyebrow-pill">
              <span className="h-1.5 w-1.5 rounded-full bg-berry" aria-hidden="true" />
              Lovy Bee · Independent Indian Studio
            </span>

            <h1 className="mt-7 text-[clamp(3.15rem,8.4vw,7.4rem)] leading-[0.89] tracking-[-0.03em]">
              <span className="block">Little things.</span>
              <span className="mt-1 block">
                <span className="layered">Lovely</span> living.
              </span>
            </h1>

            <p className="mt-8 max-w-lg text-[1.125rem] leading-relaxed text-ink-soft">
              3D-printed table lamps, controller stands and sculptural desk objects alongside
              hydrocolloid acne patches and everyday carry keychains.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/shop/" className="btn group">
                <span>Explore all {total} pieces</span>
                <span className="btn-disc" aria-hidden="true">
                  <ArrowRight className="h-4 w-4" strokeWidth={1.35} />
                </span>
              </Link>
              <a href="#shelves" className="btn btn-line group">
                <span>Two collections</span>
                <span className="btn-disc" aria-hidden="true">
                  <ArrowDown className="h-4 w-4" strokeWidth={1.35} />
                </span>
              </a>
            </div>
          </div>

          {/* Z-Axis Cascade on md+ — collapses cleanly with zero overlap/rotation below 768px */}
          <div className="relative min-w-0 lg:col-span-6">
            <div className="flex flex-col gap-6 md:relative md:block md:pb-14">
              {lead && (
                <Link
                  href={`/products/${lead.slug}/`}
                  className="group block w-full md:ml-auto md:w-[82%] md:rotate-[1deg] transition-transform duration-700 ease-[var(--ease-agency)] hover:rotate-0"
                >
                  <div className="bezel-outer">
                    <div className="bezel-inner aspect-[4/4.2] bg-paper-deep">
                      <img
                        src={assetUrl(lead.featuredImage.src)}
                        alt={lead.featuredImage.alt}
                        className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-agency)] group-hover:scale-[1.03]"
                        fetchPriority="high"
                      />
                    </div>
                  </div>
                  <span className="label mt-3 flex items-center justify-end gap-1.5 text-ink-soft transition-colors group-hover:text-berry">
                    No. {getProductNumber(lead)} · Botanical Table Lamp
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.35} aria-hidden="true" />
                  </span>
                </Link>
              )}

              {accent && (
                <Link
                  href={`/products/${accent.slug}/`}
                  className="group block w-full md:absolute md:bottom-0 md:left-0 md:w-[44%] md:-rotate-[2.5deg] transition-transform duration-700 ease-[var(--ease-agency)] hover:rotate-0"
                >
                  <div className="bezel-outer-sm bg-paper/90">
                    <div className="bezel-inner-sm aspect-[4/3] bg-paper-deep">
                      <img
                        src={assetUrl(accent.featuredImage.src)}
                        alt={accent.featuredImage.alt}
                        className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-agency)] group-hover:scale-[1.04]"
                      />
                    </div>
                  </div>
                  <span className="label mt-2.5 flex items-center gap-1.5 text-ink-soft transition-colors group-hover:text-berry">
                    No. {getProductNumber(accent)} · Mini Stash Jar
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.35} aria-hidden="true" />
                  </span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      <StatStrip />

      {/* Two Shelves — Asymmetrical Split Bento */}
      <section id="shelves" aria-label="Collections" className="mx-auto max-w-[88rem] px-4 py-24 sm:px-8 lg:py-32">
        <Reveal>
          <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="eyebrow-pill">Curated Shelves</span>
              <h2 className="mt-4 text-[clamp(2.25rem,4.8vw,3.75rem)] leading-[0.98] tracking-[-0.025em]">
                Two distinct <span className="layered">worlds.</span>
              </h2>
            </div>
            <p className="max-w-md text-[1rem] leading-relaxed text-ink-soft">
              Architectural ambient lighting crafted in small batches alongside soft-touch carry
              pieces made for handbags and pockets.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {orderedCategories.map((cat) => {
            const is3D = cat.slug === "3d-creations";
            return (
              <Reveal
                key={cat.slug}
                delay={is3D ? 0 : 0.08}
                className={is3D ? "lg:col-span-7" : "lg:col-span-5"}
              >
                <div className={is3D ? "bezel-outer-dark h-full" : "bezel-outer h-full"}>
                  <div
                    className={`flex h-full flex-col justify-between p-6 sm:p-8 lg:p-10 ${
                      is3D
                        ? "lamp-room on-dark bezel-inner-dark"
                        : "blush-room bezel-inner"
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="eyebrow-pill">{cat.eyebrow}</span>
                        <span className="label opacity-80">
                          {countByCategory(cat.slug)} pieces
                        </span>
                      </div>

                      <div className={`mt-6 ${is3D ? "bezel-outer-dark" : "bezel-outer-sm bg-white/50"}`}>
                        <Link
                          href={cat.href}
                          className={`group block aspect-[16/10] overflow-hidden ${
                            is3D ? "bezel-inner-dark" : "bezel-inner-sm"
                          }`}
                        >
                          <img
                            src={assetUrl(cat.coverImage)}
                            alt={cat.coverAlt}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-agency)] group-hover:scale-[1.04]"
                          />
                        </Link>
                      </div>

                      <h3 className="mt-7 font-display text-3xl leading-tight sm:text-4xl">
                        {cat.name}
                      </h3>
                      <p
                        className={`mt-3 max-w-lg text-[0.98rem] leading-relaxed ${
                          is3D ? "text-paper/80" : "text-ink/85"
                        }`}
                      >
                        {cat.shortDescription}
                      </p>
                    </div>

                    <div className="mt-8 pt-2">
                      <Link
                        href={cat.href}
                        className={`btn group w-full sm:w-auto ${
                          is3D ? "btn-glow" : "btn-blush"
                        }`}
                      >
                        <span>Open {cat.name}</span>
                        <span className="btn-disc" aria-hidden="true">
                          <ArrowRight className="h-4 w-4" strokeWidth={1.35} />
                        </span>
                      </Link>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      <DataGraphics />

      {/* Asymmetrical Bento Wall */}
      <section aria-label="Featured objects" className="mx-auto max-w-[88rem] px-4 py-24 sm:px-8 lg:py-32">
        <Reveal>
          <div className="mb-12 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="eyebrow-pill">Catalogue Preview</span>
              <h2 className="mt-4 text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[0.98] tracking-[-0.025em]">
                Objects from both shelves.
              </h2>
            </div>
            <Link href="/shop/" className="btn btn-line group self-start sm:self-auto">
              <span>See all {total} pieces</span>
              <span className="btn-disc" aria-hidden="true">
                <ArrowRight className="h-4 w-4" strokeWidth={1.35} />
              </span>
            </Link>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
          {featuredWall && (
            <Reveal className="md:col-span-6 md:row-span-2">
              <Link
                href={`/products/${featuredWall.slug}/`}
                className="group block h-full"
              >
                <div className="bezel-outer h-full transition-transform duration-700 ease-[var(--ease-agency)] group-hover:-translate-y-1">
                  <div className="bezel-inner relative flex h-full min-h-[22rem] flex-col justify-between bg-paper-deep">
                    <div className="relative flex-1 overflow-hidden">
                      <img
                        src={assetUrl(featuredWall.featuredImage.src)}
                        alt={featuredWall.featuredImage.alt}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-agency)] group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-4 bg-white px-6 py-5">
                      <div>
                        <p className="label text-ink-soft">
                          No. {getProductNumber(featuredWall)} · Lead Piece
                        </p>
                        <h3 className="mt-1 font-display text-2xl text-ink">
                          {featuredWall.name}
                        </h3>
                      </div>
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink/[0.06] text-ink transition-transform duration-500 ease-[var(--ease-agency)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:bg-ink group-hover:text-paper">
                        <ArrowUpRight className="h-4 w-4" strokeWidth={1.35} aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            </Reveal>
          )}

          {restWall.map((product, idx) => (
            <Reveal
              key={product.id}
              delay={0.04 * ((idx % 3) + 1)}
              className="md:col-span-3"
            >
              <Link
                href={`/products/${product.slug}/`}
                aria-label={product.name}
                className="group block h-full"
              >
                <div className="bezel-outer-sm h-full transition-transform duration-700 ease-[var(--ease-agency)] group-hover:-translate-y-1">
                  <div className="bezel-inner-sm relative flex h-full flex-col bg-white">
                    <div className="aspect-square overflow-hidden bg-paper-deep">
                      <img
                        src={assetUrl(product.featuredImage.src)}
                        alt={product.featuredImage.alt}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-agency)] group-hover:scale-[1.04]"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 px-4 py-3.5">
                      <p className="truncate text-[0.9rem] font-medium text-ink">
                        {product.name}
                      </p>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 shrink-0 text-ink-soft transition-transform duration-500 ease-[var(--ease-agency)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-berry"
                        strokeWidth={1.35}
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Editorial Closing Strip */}
      <section className="mx-auto max-w-[88rem] px-4 pb-24 sm:px-8">
        <Reveal>
          <div className="bezel-outer">
            <div className="blush-room bezel-inner flex flex-col items-start justify-between gap-6 px-6 py-8 sm:flex-row sm:items-center sm:px-10 sm:py-10">
              <div>
                <span className="eyebrow-pill">Marketplaces &amp; Community</span>
                <p className="mt-3 font-display text-2xl text-ink sm:text-3xl">
                  Sold directly on Amazon &amp; Flipkart.
                </p>
              </div>
              <a
                href={siteConfig.social.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn group shrink-0"
              >
                <span>Follow {siteConfig.social.instagramHandle}</span>
                <span className="btn-disc" aria-hidden="true">
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.35} />
                </span>
              </a>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
