import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { siteConfig } from "@/config/site";
import { buildPageMetadata, buildWebPageJsonLd } from "@/lib/seo";

const termsDescription =
  "Terms of Use and marketplace purchase disclaimer for Lovy Bee.";

export const metadata = buildPageMetadata({
  title: "Terms of Use",
  description: termsDescription,
  path: "/terms/",
});

export default function TermsPage() {
  return (
    <div className="pb-24 pt-8">
      <div className="mx-auto max-w-3xl space-y-10 px-4 sm:px-8">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Terms of Use" }]} />

        <div className="bezel-outer">
          <article className="bezel-inner space-y-8 bg-[#FAF7F2] p-7 sm:p-12">
            <div>
              <span className="eyebrow-pill">Draft for review</span>
              <h1 className="mt-4 text-[clamp(2.4rem,5.5vw,4rem)] leading-[0.95] tracking-[-0.03em]">
                Terms of Use
              </h1>
            </div>

          <section className="space-y-2 leading-relaxed">
            <h2 className="font-display text-2xl">
              Product selection and ordering
            </h2>
            <p>
              Saving an item does not reserve stock. Where online ordering is available, WooCommerce
              checks availability and confirms the final amount at checkout. For tracking, use the
              private order status link if your confirmation includes one. Contact Lovy Bee for help.
            </p>
          </section>

          <section className="space-y-2 leading-relaxed">
            <h2 className="font-display text-2xl">
              Marketplace Purchase Disclaimer
            </h2>
            <p>
              {siteConfig.marketplaces.disclaimer} {siteConfig.marketplaces.orderEnquiryNote}
            </p>
          </section>

          <section className="space-y-2 leading-relaxed">
            <h2 className="font-display text-2xl">
              Brand Intellectual Property
            </h2>
            <p>
              Lovy Bee branding, product creatives, and photography belong to{" "}
              {siteConfig.brand.name}. Please do not reproduce brand imagery or copy without
              permission.
            </p>
          </section>
          </article>
        </div>
      </div>
      <JsonLd
        data={buildWebPageJsonLd({
          type: "WebPage",
          name: "Terms of Use — Lovy Bee",
          description: termsDescription,
          path: "/terms/",
          breadcrumbs: [
            { name: "Home", path: "/" },
            { name: "Terms of Use", path: "/terms/" },
          ],
        })}
      />
    </div>
  );
}
