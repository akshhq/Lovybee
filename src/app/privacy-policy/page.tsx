import { Breadcrumbs } from "@/components/Breadcrumbs";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Privacy Policy",
  description: "Privacy Policy for the Lovy Bee digital product catalogue website.",
  path: "/privacy-policy/",
});

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-[var(--bg-page)] min-h-screen py-10 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-8 space-y-10">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]} />

        <article className="space-y-8 border-t border-[var(--rule)] pt-8">
          <header className="space-y-2 border-b border-[var(--rule)] pb-6">
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
              Privacy Policy
            </h1>
            <p className="text-sm text-[var(--ink-muted)]">
              Last updated: November {siteConfig.copyrightYear}
            </p>
          </header>

          <section className="space-y-2 text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
            <h2 className="font-display text-xl font-semibold text-[var(--ink)]">
              1. Catalogue-Only Storefront
            </h2>
            <p>
              This website serves strictly as {siteConfig.brand.name}&apos;s product discovery
              catalogue. We do not collect payment details, create customer accounts, or process
              purchases directly on this site.
            </p>
          </section>

          <section className="space-y-2 text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
            <h2 className="font-display text-xl font-semibold text-[var(--ink)]">
              2. External Marketplaces
            </h2>
            <p>
              When you open an Amazon or Flipkart listing or visit our Instagram profile, you leave
              this site and are governed by that platform&apos;s privacy policy and terms of
              service.
            </p>
          </section>

          <section className="space-y-2 text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
            <h2 className="font-display text-xl font-semibold text-[var(--ink)]">
              3. Contact Enquiries
            </h2>
            <p>
              If you submit an enquiry through an enabled contact channel, your name, email
              address, optional phone number, and message are used solely to reply to your
              question.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
