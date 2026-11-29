import { Breadcrumbs } from "@/components/Breadcrumbs";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Terms of Use",
  description: "Terms of Use and marketplace purchase disclaimer for Lovy Bee.",
  path: "/terms/",
});

export default function TermsPage() {
  return (
    <div className="bg-[var(--bg-page)] min-h-screen py-10 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-8 space-y-10">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Terms of Use" }]} />

        <article className="space-y-8 border-t border-[var(--rule)] pt-8">
          <header className="space-y-2 border-b border-[var(--rule)] pb-6">
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
              Terms of Use
            </h1>
            <p className="text-sm text-[var(--ink-muted)]">
              Last updated: November {siteConfig.copyrightYear}
            </p>
          </header>

          <section className="space-y-2 text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
            <h2 className="font-display text-xl font-semibold text-[var(--ink)]">
              1. Informational Showcase
            </h2>
            <p>
              All product photographs, descriptions, colour options, and specifications on{" "}
              {siteConfig.brand.name} are provided for product browsing and reference.
            </p>
          </section>

          <section className="space-y-2 text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
            <h2 className="font-display text-xl font-semibold text-[var(--ink)]">
              2. Marketplace Purchase Disclaimer
            </h2>
            <p>
              {siteConfig.marketplaces.disclaimer} {siteConfig.marketplaces.orderEnquiryNote}
            </p>
          </section>

          <section className="space-y-2 text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
            <h2 className="font-display text-xl font-semibold text-[var(--ink)]">
              3. Brand Property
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
  );
}
