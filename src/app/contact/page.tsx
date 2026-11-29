import { Info, Mail, MessageCircle, Phone } from "lucide-react";
import { InstagramIcon } from "@/components/BrandIcons";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ContactForm } from "@/components/ContactForm";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Contact Us",
  description:
    "Reach out to Lovy Bee for product enquiries, custom 3D creations, collaborations, or marketplace guidance.",
  path: "/contact/",
});

export default function ContactPage() {
  const whatsappUrl = siteConfig.contact.whatsappNumber
    ? `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
        siteConfig.contact.whatsappMessage
      )}`
    : "";

  return (
    <div className="bg-[var(--bg-page)] min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-4">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#923D62]">
              Get In Touch
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#252525]">
              Contact Lovy Bee
            </h1>
            <p className="text-sm sm:text-base text-[#5E5459] leading-relaxed">
              Have a question about one of our products, colours, or gifting options? Connect with
              us directly below.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Contact Details + Marketplace Note */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-3xl bg-white border border-[var(--border-subtle)] p-6 sm:p-7 shadow-[var(--shadow-soft)] space-y-5">
              <h2 className="font-display text-2xl font-semibold text-[#252525]">
                Brand Channels
              </h2>

              <ul className="space-y-4 text-sm">
                <li>
                  <a
                    href={siteConfig.social.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3.5 group"
                  >
                    <span className="p-2.5 rounded-2xl bg-[#FFF1F5] text-[#923D62] shrink-0">
                      <InstagramIcon className="w-5 h-5" />
                    </span>
                    <div>
                      <div className="font-semibold text-[#252525] group-hover:text-[#923D62] transition-colors">
                        Instagram
                      </div>
                      <div className="text-[var(--ink-muted)]">
                        {siteConfig.social.instagramHandle}
                      </div>
                    </div>
                  </a>
                </li>

                {siteConfig.contact.email && (
                  <li>
                    <a
                      href={`mailto:${siteConfig.contact.email}`}
                      className="flex items-start gap-3.5 group"
                    >
                      <span className="p-2.5 rounded-2xl bg-[#FFF1F5] text-[#923D62] shrink-0">
                        <Mail className="w-5 h-5" />
                      </span>
                      <div>
                        <div className="font-semibold text-[#252525] group-hover:text-[#923D62] transition-colors">
                          Email
                        </div>
                        <div className="text-[var(--ink-muted)]">{siteConfig.contact.email}</div>
                      </div>
                    </a>
                  </li>
                )}

                {siteConfig.contact.phone && (
                  <li>
                    <a
                      href={`tel:${siteConfig.contact.phone}`}
                      className="flex items-start gap-3.5 group"
                    >
                      <span className="p-2.5 rounded-2xl bg-[#FFF1F5] text-[#923D62] shrink-0">
                        <Phone className="w-5 h-5" />
                      </span>
                      <div>
                        <div className="font-semibold text-[#252525] group-hover:text-[#923D62] transition-colors">
                          Phone
                        </div>
                        <div className="text-[var(--ink-muted)]">{siteConfig.contact.phone}</div>
                      </div>
                    </a>
                  </li>
                )}
              </ul>

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 px-5 py-3 rounded-full bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chat on WhatsApp</span>
                </a>
              )}
            </div>

            <div className="rounded-3xl bg-[#FFF9F5] border border-[var(--border-subtle)] p-6 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#252525]">
                <Info className="w-4 h-4 text-[#923D62] shrink-0" />
                <span>Orders, Shipping &amp; Returns</span>
              </div>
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
