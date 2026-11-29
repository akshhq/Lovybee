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
    <div className="bg-[var(--bg-page)] min-h-screen py-10 sm:py-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Terms of Use" }]} />

        <article className="rounded-3xl bg-white border border-[var(--border-subtle)] p-7 sm:p-10 space-y-6 shadow-[var(--shadow-soft)]">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#252525]">
            Terms of Use
          </h1>
          <p className="text-sm text-[var(--ink-muted)]">
            Last updated: November {siteConfig.copyrightYear}
          </p>

          <section className="space-y-2 text-sm sm:text-base text-[#4E464A] leading-relaxed">
            <h2 className="font-display text-xl font-semibold text-[#252525]">
              1. Informational Showcase
            </h2>
            <p>
              All product photographs, descriptions, colour options, and details on{" "}
              {siteConfig.brand.name} are provided for product discovery and informational
              purposes.
            </p>
          </section>

          <section className="space-y-2 text-sm sm:text-base text-[#4E464A] leading-relaxed">
            <h2 className="font-display text-xl font-semibold text-[#252525]">
              2. Marketplace Purchase Disclaimer
            </h2>
            <p>
              {siteConfig.marketplaces.disclaimer} {siteConfig.marketplaces.orderEnquiryNote}
            </p>
          </section>

          <section className="space-y-2 text-sm sm:text-base text-[#4E464A] leading-relaxed">
            <h2 className="font-display text-xl font-semibold text-[#252525]">
              3. Brand Intellectual Property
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
