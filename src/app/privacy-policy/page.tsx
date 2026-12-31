import { PolicyPage } from "@/components/PolicyPage";
import { JsonLd } from "@/components/JsonLd";
import { buildPageMetadata, buildWebPageJsonLd } from "@/lib/seo";

const privacyDescription =
  "Privacy Policy for the LovyBee digital product catalogue website.";

export const metadata = buildPageMetadata({
  index: false, follow: false,
  title: "Privacy Policy",
  description: privacyDescription,
  path: "/privacy-policy/",
});

export default function PrivacyPolicyPage() {
  return (
    <PolicyPage title="Privacy Policy">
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
      <JsonLd
        data={buildWebPageJsonLd({
          type: "WebPage",
          name: "Privacy Policy — LovyBee",
          description: privacyDescription,
          path: "/privacy-policy/",
          breadcrumbs: [
            { name: "Home", path: "/" },
            { name: "Privacy Policy", path: "/privacy-policy/" },
          ],
        })}
      />
    </PolicyPage>
  );
}
