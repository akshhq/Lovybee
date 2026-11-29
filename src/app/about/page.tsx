import { ArrowRight, HeartHandshake, Layers, Palette } from "lucide-react";
import Link from "next/link";
import { InstagramIcon } from "@/components/BrandIcons";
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
      <section className="border-b border-[#252525]/8 bg-gradient-to-b from-[#FFF1F5] to-[#FFF9F5] py-10 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About Us" }]} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <HeroEntrance className="lg:col-span-6 space-y-5">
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

            <HeroEntrance delay={0.08} className="lg:col-span-6 grid grid-cols-2 gap-4 items-center">
              <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-[#F4EFE9] shadow-[var(--shadow-card)]">
                <img
                  src={assetUrl("/images/products/3d-creations/lamps-lighting/botanical-leaf-lamp-01.webp")}
                  alt="Botanical Leaf 3D-printed table lamp"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-[#FDF3F7] shadow-[var(--shadow-card)] mt-6">
                <img
                  src={assetUrl("/images/products/beauty-lifestyle/lip-balm-eyeliner-holders/butterfly-lip-balm-eyeliner-keychain.webp")}
                  alt="Butterfly Lip Balm and Eyeliner Holder Keychain"
                  className="w-full h-full object-cover"
                />
              </div>
            </HeroEntrance>
          </div>
        </div>
      </section>

      {/* Creative Philosophy (Hairline architectural grid, no identical box cards) */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <FadeIn>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#252525]">
              How We Approach Design &amp; Function
            </h2>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#252525]/10 border-y border-[#252525]/10">
            <div className="py-6 md:px-7 first:md:pl-0 last:md:pr-0 space-y-3">
              <Palette className="w-5 h-5 text-[#923D62]" strokeWidth={1.5} />
              <h3 className="font-display text-xl font-semibold text-[#252525]">
                Character in the Details
              </h3>
              <p className="text-sm text-[#5E5459] leading-relaxed">
                From botanical leaf veining on a translucent lampshade to raised butterfly reliefs
                on a pocket balm holder, small details turn functional items into keepsakes.
              </p>
            </div>

            <div className="py-6 md:px-7 space-y-3">
              <Layers className="w-5 h-5 text-[#923D62]" strokeWidth={1.5} />
              <h3 className="font-display text-xl font-semibold text-[#252525]">
                Built for Real Spaces
              </h3>
              <p className="text-sm text-[#5E5459] leading-relaxed">
                Our 3D Creations respect desk ergonomics, warm lighting ambience, and console
                setups—never cluttering the room, always earning their spot.
              </p>
            </div>

            <div className="py-6 md:px-7 last:md:pr-0 space-y-3">
              <HeartHandshake className="w-5 h-5 text-[#923D62]" strokeWidth={1.5} />
              <h3 className="font-display text-xl font-semibold text-[#252525]">
                Simple, Transparent Shopping
              </h3>
              <p className="text-sm text-[#5E5459] leading-relaxed">
                Explore the full range comfortably on our website, then check out through Amazon
                or Flipkart with the marketplace reliability you already trust.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Two Collections Visual Band */}
      <section className="py-14 sm:py-20 bg-[#FFF9F5] border-y border-[#252525]/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <FadeIn>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#252525]">
              Explore Both Sides of Lovy Bee
            </h2>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {orderedCategories.map((cat) => (
              <div
                key={cat.slug}
                className="rounded-3xl overflow-hidden bg-white border border-[#252525]/8 shadow-[var(--shadow-soft)] flex flex-col"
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
                    <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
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
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white text-[#252525] border border-[#252525]/15 text-sm font-semibold hover:border-[#923D62]"
            >
              <span>Browse Catalogue</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
