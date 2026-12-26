import { ArrowUpRight } from "@/components/BrandIcons";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ContactForm } from "@/components/ContactForm";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Contact",
  description:
    "Ask Lovy Bee about a product, a colour, a custom 3D print or a bulk order.",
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
            label: "Email",
            value: siteConfig.contact.email,
            href: `mailto:${siteConfig.contact.email}`,
            external: false,
          },
        ]
      : []),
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
        <h1 className="mt-5 text-[clamp(1.92rem,6vw,4.5rem)] leading-[0.9] tracking-[-0.03em]">
          Contact &amp; <span className="layered">customisation</span>
        </h1>
        <p className="mt-6 max-w-xl text-[1.1rem] leading-relaxed text-ink-soft">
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
            <p className="text-[0.95rem] leading-relaxed text-ink-soft">
              {siteConfig.marketplaces.orderEnquiryNote}
            </p>
          </div>
        </div>

        <div className="min-w-0 lg:col-span-8 order-first lg:order-last">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
