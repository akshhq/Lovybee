import { ArrowRight, HeartHandshake, Layers, Sparkles } from "lucide-react";
import { InstagramIcon } from "@/components/BrandIcons";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FadeIn, HeroEntrance } from "@/components/MotionPrimitives";
import { orderedCategories } from "@/config/categories";
import { siteConfig } from "@/config/site";
import { assetUrl } from "@/lib/assets";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "About Us",
  description:
    "Discover the story behind Lovy Bee—bringing together sculptural 3D-printed creations and playful beauty & lifestyle essentials.",
  path: "/about/",
});

export default function AboutPage() {
  return (
    <div className="bg-[var(--bg-page)]">
      {/* Editorial Story Hero */}
      <section className="border-b border-[var(--border-subtle)] bg-gradient-to-b from-[#FFF1F5] to-[#FFF9F5] py-10 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About Us" }]} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <HeroEntrance className="lg:col-span-7 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#923D62]">
                Our Story
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#252525] leading-tight">
                Thoughtful Little Objects for Everyday Joy
              </h1>
              <p className="text-base sm:text-lg text-[#4E464A] leading-relaxed">
                Lovy Bee began with a simple belief: the everyday things on your desk, beside
                your bed, and clipped to your favourite bag deserve to feel personal, expressive,
                and genuinely useful.
              </p>
              <p className="text-sm sm:text-base text-[#5E5459] leading-relaxed">
                Instead of staying inside a single narrow box, we bring two creative worlds
                together—tactile 3D-printed home lighting, gaming stands, and studio gear on one
                side, and playful skincare and carry-along beauty accessories on the other.
              </p>
            </HeroEntrance>

            <HeroEntrance delay={0.1} className="lg:col-span-5 flex justify-center">
              <div className="p-8 rounded-3xl bg-white border border-[#E89AB5]/35 shadow-[var(--shadow-card)] text-center space-y-4 max-w-sm w-full">
                <img
                  src={assetUrl(siteConfig.brand.logo.src)}
                  alt={siteConfig.brand.logo.alt}
                  className="w-40 h-40 mx-auto rounded-full object-cover ring-4 ring-[#FFF1F5]"
                />
                <div>
                  <div className="font-display text-2xl font-semibold text-[#252525]">
                    {siteConfig.brand.wordmark}
                  </div>
                  <p className="text-xs uppercase tracking-[0.16em] text-[#923D62] mt-1">
                    {siteConfig.brand.tagline}
                  </p>
                </div>
              </div>
            </HeroEntrance>
          </div>
        </div>
      </section>

      {/* Creative Philosophy */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <FadeIn className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#923D62]">
              Creative Philosophy
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#252525]">
              How We Approach Design &amp; Function
            </h2>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FadeIn className="rounded-3xl bg-[#FFF9F5] border border-[var(--border-subtle)] p-7 space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-[#FFF1F5] text-[#923D62] flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-semibold text-[#252525]">
                Character in the Details
              </h3>
              <p className="text-sm text-[#5E5459] leading-relaxed">
                From botanical leaf veining on a translucent lampshade to raised butterfly reliefs
                on a pocket balm holder, small details turn functional items into keepsakes.
              </p>
            </FadeIn>

            <FadeIn delay={0.07} className="rounded-3xl bg-[#FFF9F5] border border-[var(--border-subtle)] p-7 space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-[#E8DDF8] text-[#923D62] flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-semibold text-[#252525]">
                Built for Real Spaces
              </h3>
              <p className="text-sm text-[#5E5459] leading-relaxed">
                Our 3D Creations respect desk ergonomics, warm lighting ambience, and console
                setups—never cluttering the room, always earning their spot.
              </p>
            </FadeIn>

            <FadeIn delay={0.14} className="rounded-3xl bg-[#FFF9F5] border border-[var(--border-subtle)] p-7 space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-[#FFF1F5] text-[#923D62] flex items-center justify-center">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-semibold text-[#252525]">
                Simple, Transparent Shopping
              </h3>
              <p className="text-sm text-[#5E5459] leading-relaxed">
                Explore the full range comfortably on our website, then check out through Amazon
                or Flipkart with the marketplace reliability you already trust.
              </p>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Two Collections Visual Band */}
      <section className="py-14 sm:py-20 bg-[#FFF9F5] border-y border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <FadeIn className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#923D62]">
              Our Collections
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#252525]">
              Explore Both Sides of Lovy Bee
            </h2>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {orderedCategories.map((cat) => (
              <div
                key={cat.slug}
                className="rounded-3xl overflow-hidden bg-white border border-[var(--border-subtle)] shadow-[var(--shadow-soft)] flex flex-col"
              >
                <div className="aspect-[16/10] overflow-hidden">
                  <img
                    src={assetUrl(cat.coverImage)}
                    alt={cat.coverAlt}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 sm:p-8 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <h3 className="font-display text-2xl font-semibold text-[#252525]">
                      {cat.name}
                    </h3>
                    <p className="text-sm text-[#5E5459] leading-relaxed">
                      {cat.editorialDescription}
                    </p>
                  </div>
                  <Link
                    href={cat.href}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#923D62] hover:underline underline-offset-4"
                  >
                    <span>Explore {cat.name}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Instagram CTA */}
      <section className="py-14 sm:py-20 bg-[#FFF1F5]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-5">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#252525]">
            Follow Our Latest Drops on Instagram
          </h2>
          <p className="text-sm sm:text-base text-[#5E5459] max-w-xl mx-auto leading-relaxed">
            See behind-the-scenes 3D prints, new colourways, and skincare reels directly on{" "}
            {siteConfig.social.instagramHandle}.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <a
              href={siteConfig.social.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#923D62] text-white text-sm font-semibold hover:bg-[#7A3151] transition-colors"
            >
              <InstagramIcon className="w-4 h-4" />
              <span>Follow {siteConfig.social.instagramHandle}</span>
            </a>
            <Link
              href="/shop/"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white text-[#252525] border border-[var(--border-subtle)] text-sm font-semibold hover:border-[#923D62]"
            >
              <span>Browse Catalogue</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
