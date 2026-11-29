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
    <div className="bg-[var(--bg-page)] min-h-screen py-10 sm:py-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]} />

        <article className="rounded-3xl bg-white border border-[var(--border-subtle)] p-7 sm:p-10 space-y-6 shadow-[var(--shadow-soft)]">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#252525]">
            Privacy Policy
          </h1>
          <p className="text-sm text-[var(--ink-muted)]">
            Last updated: November {siteConfig.copyrightYear}
          </p>

          <section className="space-y-2 text-sm sm:text-base text-[#4E464A] leading-relaxed">
            <h2 className="font-display text-xl font-semibold text-[#252525]">
              1. Catalogue-Only Storefront
            </h2>
            <p>
              This website serves strictly as {siteConfig.brand.name}&apos;s product discovery
              catalogue. We do not collect payment details, create customer accounts, or process
              purchases directly on this site.
            </p>
          </section>

          <section className="space-y-2 text-sm sm:text-base text-[#4E464A] leading-relaxed">
            <h2 className="font-display text-xl font-semibold text-[#252525]">
              2. External Marketplaces
            </h2>
            <p>
              When you click a marketplace link (such as Amazon or Flipkart) or visit our
              Instagram profile, you leave this site and are governed by that platform&apos;s
              respective privacy policy and terms of service.
            </p>
          </section>

          <section className="space-y-2 text-sm sm:text-base text-[#4E464A] leading-relaxed">
            <h2 className="font-display text-xl font-semibold text-[#252525]">
              3. Contact Enquiries
            </h2>
            <p>
              If you submit an enquiry using an enabled contact channel, your name, email
              address, optional phone number, and message are used solely to respond to your
              question.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
