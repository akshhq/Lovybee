import { siteConfig } from "@/config/site";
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
          variants and quantities to check prices and availability. You enter contact and billing
          or delivery details on LovyBee; those details are securely sent to WooCommerce to
          calculate the order and fulfil it. Razorpay opens a secure payment window and receives
          the details required to process your payment. LovyBee does not collect or store your
          card details. Your bank or UPI app may require a separate authentication step.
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
          question. Enquiries are delivered to our support mailbox. For privacy enquiries,
          email <a className="underline break-all" href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a>.
        </p>
      </section>
      <section className="space-y-2 leading-relaxed">
        <h2 className="font-display text-2xl">Optional website analytics</h2>
        <p>
          When you allow analytics, Google Tag Manager may load measurement tools
          to help us understand use of our public catalogue. Analytics are optional;
          you can change your preference using the footer. We do not send checkout,
          payment or contact details through this integration. Advertising consent
          remains disabled.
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
