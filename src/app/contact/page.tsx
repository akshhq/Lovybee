import { ArrowUpRight } from "@/components/BrandIcons";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ContactForm } from "@/components/ContactForm";
import { JsonLd } from "@/components/JsonLd";
import { siteConfig } from "@/config/site";
import { buildFaqJsonLd, buildPageMetadata, buildWebPageJsonLd } from "@/lib/seo";

const contactDescription =
  "Ask LovyBee about a product, a colour, a custom 3D print or a bulk order.";

const contactFaq = [
  {
    question: "Can you deliver to my PIN code?",
    answer: "Send the product name, quantity and destination PIN code so we can check coverage, charges and timing before you decide.",
  },
  {
    question: "How do I check if I can return an item?",
    answer: "Tell us which product you are considering and whether you need a custom finish. Ask about eligibility, deadlines and return postage before ordering.",
  },
  {
    question: "What should I include in a custom 3D printing enquiry?",
    answer:
      "Include dimensions, quantity, your deadline and any reference images so LovyBee can discuss what is possible.",
  },
  {
    question: "Where do I get help with an Amazon or Flipkart order?",
    answer:
      "Orders placed on Amazon or Flipkart are handled by that marketplace. For order status, shipping, replacements or returns, contact that marketplace's support team.",
  },
  {
    question: "How can I reach LovyBee directly?",
    answer: `You can message LovyBee on Instagram (${siteConfig.social.instagramHandle}) or email ${siteConfig.contact.email}. You can also use the enquiry form on this page.`,
  },
];

export const metadata = buildPageMetadata({
  title: "Contact & Custom 3D Printing Enquiries",
  description: contactDescription,
  path: "/contact/",
});

export default function ContactPage() {
  const whatsappUrl = siteConfig.contact.whatsappNumber
    ? `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
        siteConfig.contact.whatsappMessage
      )}`
    : "";

  const channels = [
    {
      label: "Instagram",
      value: siteConfig.social.instagramHandle,
      href: siteConfig.social.instagramUrl,
      external: true,
    },
    ...(siteConfig.contact.email
      ? [
          {
            label: "Customer support",
            value: siteConfig.contact.email,
            href: `mailto:${siteConfig.contact.email}`,
            external: false,
          },
        ]
      : []),
    { label: "Website orders", value: siteConfig.contact.ordersEmail, href: `mailto:${siteConfig.contact.ordersEmail}`, external: false },
    { label: "General & collaborations", value: siteConfig.contact.helloEmail, href: `mailto:${siteConfig.contact.helloEmail}`, external: false },
    ...(siteConfig.contact.phone
      ? [
          {
            label: "Phone",
            value: siteConfig.contact.phone,
            href: `tel:${siteConfig.contact.phone}`,
            external: false,
          },
        ]
      : []),
    ...(whatsappUrl
      ? [
          {
            label: "WhatsApp",
            value: "Start a chat",
            href: whatsappUrl,
            external: true,
          },
        ]
      : []),
  ];

  return (
    <div className="mx-auto max-w-[88rem] px-4 pb-14 pt-5 sm:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />

      <header className="mb-8 mt-5">
        <span className="eyebrow-pill">Get in touch</span>
        <h1 className="mt-5 text-display leading-[1.05] text-balance tracking-[-0.03em]">
          Contact &amp; <span className="text-berry">customisation</span>
        </h1>
        <p className="mt-6 max-w-xl text-body sm:text-action leading-relaxed text-ink-soft">
          Colours, lamp compatibility, custom 3D batches, or bulk gifting. Orders already placed on
          Amazon or Flipkart are handled by that marketplace&apos;s support.
        </p>
      </header>

      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="min-w-0 space-y-6 lg:col-span-4">
          <div className="bezel-outer-sm">
            <div className="bezel-inner-sm bg-white p-6 space-y-4">
              <p className="label text-ink-soft">Direct channels</p>
              <ul className="space-y-3">
                {channels.map((channel) => (
                  <li key={channel.label}>
                    <a
                      href={channel.href}
                      {...(channel.external
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                      className="group flex items-center justify-between flex-wrap gap-2 rounded-2xl bg-paper-deep/70 px-4 py-3.5 ring-1 ring-ink/[0.06] transition-colors hover:bg-ink hover:text-paper"
                    >
                      <span className="label">{channel.label}</span>
                      <span className="inline-flex items-center gap-1.5 font-display text-lg">
                        <span>{channel.value}</span>
                        <ArrowUpRight className="h-4 w-4" strokeWidth={1.35} aria-hidden="true" />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-3xl bg-paper-deep p-6 ring-1 ring-ink/[0.08]">
            <p className="text-body leading-relaxed text-ink-soft">
              {siteConfig.marketplaces.orderEnquiryNote}
            </p>
          </div>
        </div>

        <div className="min-w-0 lg:col-span-8 order-first lg:order-last">
          <ContactForm />
        </div>
      </div>

      <section aria-labelledby="contact-faq" className="mt-14 max-w-3xl">
        <h2 id="contact-faq" className="text-section leading-tight">
          Enquiry questions
        </h2>
        <div className="mt-6 divide-y divide-ink/10 border-y border-ink/10">
          {contactFaq.map((item) => (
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

      <JsonLd
        data={buildWebPageJsonLd({
          type: "ContactPage",
          name: "Contact — LovyBee",
          description: contactDescription,
          path: "/contact/",
          breadcrumbs: [
            { name: "Home", path: "/" },
            { name: "Contact", path: "/contact/" },
          ],
        })}
      />
      <JsonLd data={buildFaqJsonLd("/contact/", contactFaq)} />
    </div>
  );
}
