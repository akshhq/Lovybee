import { ArrowRight, ArrowUpRight } from "@/components/BrandIcons";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";

import { orderedCategories } from "@/config/categories";
import { siteConfig } from "@/config/site";
import { assetUrl } from "@/lib/assets";
import { CatalogueCount } from "@/components/CatalogueCount";
import { JsonLd } from "@/components/JsonLd";
import { buildFaqJsonLd, buildPageMetadata, buildWebPageJsonLd } from "@/lib/seo";

const aboutDescription =
  "Lovy Bee is an independent Indian brand with two collections: Skin care & Beauty and Lifestyle, including 3D-printed objects.";

const aboutFaq = [
  {
    question: "What does Lovy Bee sell?",
    answer:
      "Lovy Bee is an independent Indian brand with two collections: Skin care & Beauty (acne patches and Korean nail designs) and Lifestyle (3D-printed lamps, PlayStation controller stands, dashboard idols and motorsport decor).",
  },
  {
    question: "How do I buy Lovy Bee products?",
    answer:
      "Browse the collections on this website, save favourites in your browser and check each product page for available ordering options. Where online ordering is enabled, WooCommerce handles checkout; orders placed on Amazon or Flipkart are handled by that marketplace.",
  },
  {
    question: "Can I request a custom 3D-printed product?",
    answer:
      "Yes. Use the custom 3D print option on the contact page and share dimensions, quantity, deadline and any reference images so Lovy Bee can confirm what is possible.",
  },
];

export const metadata = buildPageMetadata({
  title: "About",
  description: aboutDescription,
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
            <h1 className="mt-5 text-display leading-[1.06] text-balance tracking-[-0.03em]">
              Thoughtfully made. <span className="text-berry">Lovely</span> by design.
            </h1>
            <div className="mt-8 max-w-2xl space-y-5 text-body sm:text-action leading-relaxed text-ink-soft">
              <p>
                Lovy Bee is an independent Indian brand built around two collections. Skin care &amp; Beauty brings together acne patches and Korean nail designs. Lifestyle includes 3D-printed lamps, controller stands, dashboard idols and motorsport decor.
              </p>
              <p>
                  Browse the collections, compare finishes and save favourites in this browser.
                  Each product page shows the available ordering options.
              </p>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-5">
            <div className="grid grid-cols-2 items-start gap-4 lg:ml-auto lg:max-w-md">
              <div className="bezel-outer-sm">
                <div className="bezel-inner-sm aspect-[4/5] bg-paper-deep">
                  <img
                    src={assetUrl(
                      "/images/catalogue/lamp-blue-01.webp"
                    )}
                    alt="Blue Spiral Vase lamp"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <div className="bezel-outer-sm mt-8">
                <div className="bezel-inner-sm aspect-[4/5] bg-paper-deep">
                  <img
                    src={assetUrl(
                      "/images/catalogue/lbkn04-01.webp"
                    )}
                    alt="Butterfly Korean nails"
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
            const is3D = cat.slug === "lifestyle";
            return (
              <div key={cat.slug}>
                <div className={is3D ? "bezel-outer-dark h-full" : "bezel-outer h-full"}>
                  <div
                    className={`flex h-full flex-col justify-between p-6 sm:p-10 ${
                      is3D
                        ? "lamp-room on-dark bezel-inner-dark"
                        : "blush-room bezel-inner"
                    }`}
                  >
                    <div>
                      <span className="eyebrow-pill">
                        <CatalogueCount category={cat.slug}/>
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
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="about-faq" className="mx-auto max-w-[88rem] px-4 py-12 sm:px-8">
        <h2 id="about-faq" className="text-section leading-tight">
          Common questions
        </h2>
        <div className="mt-6 max-w-3xl divide-y divide-ink/10 border-y border-ink/10">
          {aboutFaq.map((item) => (
            <details key={item.question} className="group">
              <summary className="cursor-pointer py-4 list-none font-display text-product hover:text-berry text-ink marker:hidden flex items-center justify-between gap-4">
                <span>{item.question}</span>
                <span aria-hidden="true" className="text-ink-soft transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="pb-4 max-w-2xl leading-relaxed text-ink-soft">{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[88rem] px-4 py-12 sm:px-8">
        <div>
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <h2 className="text-4xl leading-tight sm:text-5xl lg:col-span-7">
              Questions about a piece?
            </h2>
            <div className="space-y-6 lg:col-span-5">
              <p className="leading-relaxed text-ink-soft">
                Ask about a colour, a size or a custom batch on the contact page or via Instagram.
                  For marketplace orders, contact the marketplace support team.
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
        </div>
      </section>

      <JsonLd
        data={buildWebPageJsonLd({
          type: "AboutPage",
          name: "About — Lovy Bee",
          description: aboutDescription,
          path: "/about/",
          breadcrumbs: [
            { name: "Home", path: "/" },
            { name: "About", path: "/about/" },
          ],
        })}
      />
      <JsonLd data={buildFaqJsonLd("/about/", aboutFaq)} />
    </div>
  );
}
