import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { buildPageMetadata, buildWebPageJsonLd } from "@/lib/seo";

const privacyDescription =
  "Privacy Policy for the Lovy Bee digital product catalogue website.";

export const metadata = buildPageMetadata({
  title: "Privacy Policy",
  description: privacyDescription,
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
              <span className="eyebrow-pill">Draft for review</span>
              <h1 className="mt-4 text-[clamp(2.4rem,5.5vw,4rem)] leading-[0.95] tracking-[-0.03em]">
                Privacy Policy
              </h1>
            </div>

          <section className="space-y-2 leading-relaxed">
            <h2 className="font-display text-2xl">
              Wishlist, cart and checkout
            </h2>
            <p>
              This browser stores your saved product choices and cart quantities. Remove items
              individually or clear site data to erase them. These lists do not sync across devices.
              Where online ordering is enabled, WooCommerce receives product requests and selected
              variants and quantities to check prices and availability. You enter contact, delivery
              and payment details at hosted checkout. This catalogue does not store card details.
            </p>
          </section>

          <section className="space-y-2 leading-relaxed">
            <h2 className="font-display text-2xl">
              External Marketplaces
            </h2>
            <p>
              When you click a marketplace link (such as Amazon or Flipkart) or visit our
              Instagram profile, you leave this site and are governed by that platform&apos;s
              respective privacy policy and terms of service.
            </p>
          </section>

          <section className="space-y-2 leading-relaxed">
            <h2 className="font-display text-2xl">
              Contact Enquiries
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
      <JsonLd
        data={buildWebPageJsonLd({
          type: "WebPage",
          name: "Privacy Policy — Lovy Bee",
          description: privacyDescription,
          path: "/privacy-policy/",
          breadcrumbs: [
            { name: "Home", path: "/" },
            { name: "Privacy Policy", path: "/privacy-policy/" },
          ],
        })}
      />
    </div>
  );
}
