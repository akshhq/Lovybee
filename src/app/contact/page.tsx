import { Mail, MessageCircle, Phone } from "lucide-react";
import { InstagramIcon } from "@/components/BrandIcons";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ContactForm } from "@/components/ContactForm";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Contact Us",
  description:
    "Reach out to Lovy Bee for product questions, collaborations, or marketplace guidance.",
  path: "/contact/",
});

export default function ContactPage() {
  const whatsappUrl = siteConfig.contact.whatsappNumber
    ? `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
        siteConfig.contact.whatsappMessage
      )}`
    : "";

  return (
    <div className="bg-[var(--bg-page)] text-[var(--ink)] min-h-screen py-8 sm:py-12">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-10">
        <div className="space-y-4 border-b border-[var(--rule)] pb-6">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.02em]">
              Contact Lovy Bee
            </h1>
            <p className="text-sm text-[var(--ink-muted)] max-w-md leading-relaxed">
              Questions about product colours, lamp compatibility, or upcoming marketplace drops?
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Contact Channels + Order Note */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-4">
              <h2 className="font-display text-xl font-semibold">Direct Channels</h2>
              <ul className="divide-y divide-[var(--rule)] border-y border-[var(--rule)] text-sm">
                <li>
                  <a
                    href={siteConfig.social.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between py-3.5 group"
                  >
                    <span className="inline-flex items-center gap-2.5 font-medium group-hover:text-[var(--accent)]">
                      <InstagramIcon className="w-4 h-4" />
                      <span>Instagram</span>
                    </span>
                    <span className="text-[var(--ink-muted)]">
                      {siteConfig.social.instagramHandle}
                    </span>
                  </a>
                </li>

                {siteConfig.contact.email && (
                  <li>
                    <a
                      href={`mailto:${siteConfig.contact.email}`}
                      className="flex items-center justify-between py-3.5 group"
                    >
                      <span className="inline-flex items-center gap-2.5 font-medium group-hover:text-[var(--accent)]">
                        <Mail className="w-4 h-4" strokeWidth={1.75} />
                        <span>Email</span>
                      </span>
                      <span className="text-[var(--ink-muted)]">{siteConfig.contact.email}</span>
                    </a>
                  </li>
                )}

                {siteConfig.contact.phone && (
                  <li>
                    <a
                      href={`tel:${siteConfig.contact.phone}`}
                      className="flex items-center justify-between py-3.5 group"
                    >
                      <span className="inline-flex items-center gap-2.5 font-medium group-hover:text-[var(--accent)]">
                        <Phone className="w-4 h-4" strokeWidth={1.75} />
                        <span>Phone</span>
                      </span>
                      <span className="text-[var(--ink-muted)]">{siteConfig.contact.phone}</span>
                    </a>
                  </li>
                )}
              </ul>

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Message on WhatsApp</span>
                </a>
              )}
            </div>

            <div className="border-l-2 border-[var(--ink)] pl-4 space-y-1.5">
              <h2 className="text-sm font-semibold text-[var(--ink)]">
                Orders, Shipping &amp; Returns
              </h2>
              <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
                {siteConfig.marketplaces.orderEnquiryNote}
              </p>
            </div>
          </div>

          {/* Enquiry Form */}
          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}
