import { ArrowRight, ArrowUpRight } from "@/components/BrandIcons";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Reveal } from "@/components/MotionPrimitives";
import { orderedCategories } from "@/config/categories";
import { siteConfig } from "@/config/site";
import { assetUrl } from "@/lib/assets";
import { countByCategory } from "@/lib/catalog";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "About",
  description:
    "Lovy Bee is an independent Indian brand with two shelves: 3D-printed lamps and desk pieces, and acne patches and keychains for your bag.",
  path: "/about/",
});

export default function AboutPage() {
  return (
    <div>
      <section className="mx-auto max-w-[88rem] px-4 pb-24 pt-8 sm:px-8">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About" }]} />

        <div className="mt-10 grid items-center gap-12 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <span className="eyebrow-pill">About Lovy Bee</span>
            <h1 className="mt-5 text-[clamp(2.7rem,6.6vw,5.75rem)] leading-[0.93] tracking-[-0.03em]">
              Lamps on one shelf, <span className="layered">lip balm</span> holders on the other.
            </h1>
            <div className="mt-8 max-w-2xl space-y-5 text-[1.08rem] leading-relaxed text-ink-soft">
              <p>
                Lovy Bee is an independent Indian brand built around two practical lines: small-batch
                3D-printed objects like ambient table lamps, PlayStation controller stands, a
                motorsport wall clock and a creator mic flag, alongside daily beauty and carry items
                like 36-count hydrocolloid acne patches and twist-lock keychains.
              </p>
              <p>
                This website is our complete reference catalogue. Every product page documents the
                exact photos, finishes, dimensions and materials before sending you straight to
                Amazon or Flipkart to order.
              </p>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-5">
            <div className="grid grid-cols-2 items-start gap-4 lg:ml-auto lg:max-w-md">
              <div className="bezel-outer-sm">
                <div className="bezel-inner-sm aspect-[4/5] bg-paper-deep">
                  <img
                    src={assetUrl(
                      "/images/products/3d-creations/lamps-lighting/botanical-leaf-lamp-01.webp"
                    )}
                    alt="Botanical Leaf Translucent Table Lamp lit on wood tabletop"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <div className="bezel-outer-sm mt-8">
                <div className="bezel-inner-sm aspect-[4/5] bg-paper-deep">
                  <img
                    src={assetUrl(
                      "/images/products/beauty-lifestyle/mini-storage-keychains/butterfly-mini-storage-keychain-lavender.webp"
                    )}
                    alt="Butterfly Embossed Mini Storage Keychain in Lavender"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
            <p className="label mt-5 text-ink-soft lg:text-right">{siteConfig.brand.tagline}</p>
          </div>
        </div>
      </section>

      <section aria-label="The two shelves" className="mx-auto max-w-[88rem] px-4 py-12 sm:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {orderedCategories.map((cat) => {
            const is3D = cat.slug === "3d-creations";
            return (
              <Reveal key={cat.slug}>
                <div className={is3D ? "bezel-outer-dark h-full" : "bezel-outer h-full"}>
                  <div
                    className={`flex h-full flex-col justify-between p-8 sm:p-12 ${
                      is3D
                        ? "lamp-room on-dark bezel-inner-dark"
                        : "blush-room bezel-inner"
                    }`}
                  >
                    <div>
                      <span className="eyebrow-pill">
                        {cat.eyebrow} · {countByCategory(cat.slug)} pieces
                      </span>
                      <h2 className="mt-5 text-4xl sm:text-5xl">{cat.name}</h2>
                      <p
                        className={`mt-4 max-w-md leading-relaxed ${
                          is3D ? "text-paper/80" : "text-ink/85"
                        }`}
                      >
                        {cat.editorialDescription}
                      </p>
                    </div>
                    <div className="mt-8">
                      <Link
                        href={cat.href}
                        className={`btn group ${is3D ? "btn-glow" : "btn-blush"}`}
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

      <section className="mx-auto max-w-[88rem] px-4 py-24 sm:px-8">
        <Reveal>
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <h2 className="text-4xl leading-tight sm:text-5xl lg:col-span-7">
              Questions about a piece?
            </h2>
            <div className="space-y-6 lg:col-span-5">
              <p className="leading-relaxed text-ink-soft">
                Ask about a colour, a size or a custom batch on the contact page or via Instagram.
                For an order already placed, reach out directly to the marketplace support team.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link href="/contact/" className="btn group">
                  <span>Contact</span>
                  <span className="btn-disc" aria-hidden="true">
                    <ArrowRight className="h-4 w-4" strokeWidth={1.35} />
                  </span>
                </Link>
                <a
                  href={siteConfig.social.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-line group"
                >
                  <span>{siteConfig.social.instagramHandle}</span>
                  <span className="btn-disc" aria-hidden="true">
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.35} />
                  </span>
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
