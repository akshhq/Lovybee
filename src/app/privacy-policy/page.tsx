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
    <div className="pb-24 pt-8">
      <div className="mx-auto max-w-3xl space-y-10 px-4 sm:px-8">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]} />

        <div className="bezel-outer">
          <article className="bezel-inner space-y-8 bg-[#FAF7F2] p-7 sm:p-12">
            <div>
              <span className="eyebrow-pill">Last updated: November {siteConfig.copyrightYear}</span>
              <h1 className="mt-4 text-[clamp(2.4rem,5.5vw,4rem)] leading-[0.95] tracking-[-0.03em]">
                Privacy Policy
              </h1>
            </div>

          <section className="space-y-2 leading-relaxed">
            <h2 className="font-display text-2xl">
              1. Catalogue-Only Storefront
            </h2>
            <p>
              This website serves strictly as {siteConfig.brand.name}&apos;s product discovery
              catalogue. We do not collect payment details, create customer accounts, or process
              purchases directly on this site.
            </p>
          </section>

          <section className="space-y-2 leading-relaxed">
            <h2 className="font-display text-2xl">
              2. External Marketplaces
            </h2>
            <p>
              When you click a marketplace link (such as Amazon or Flipkart) or visit our
              Instagram profile, you leave this site and are governed by that platform&apos;s
              respective privacy policy and terms of service.
            </p>
          </section>

          <section className="space-y-2 leading-relaxed">
            <h2 className="font-display text-2xl">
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
    </div>
  );
}
