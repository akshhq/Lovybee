import { Mail, Phone } from "lucide-react";
import Link from "next/link";
import { footerCollectionLinks, footerInfoLinks } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { assetUrl } from "@/lib/assets";
import { InstagramIcon } from "./BrandIcons";

export function Footer() {
  return (
    <footer className="bg-[#2B2426] text-[#F8F5ED] border-t border-white/10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12">
          {/* Brand Identity */}
          <div className="md:col-span-5 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <img
                src={assetUrl(siteConfig.brand.logo.src)}
                alt={siteConfig.brand.logo.alt}
                width={44}
                height={44}
                className="w-11 h-11 rounded-full object-cover border border-white/20"
              />
              <span className="font-display text-2xl font-semibold tracking-[-0.02em] text-white">
                Lovy<span className="text-[#F3BCD0]">Bee</span>
              </span>
            </Link>
            <p className="text-sm text-[#F8F5ED]/75 leading-relaxed max-w-sm">
              {siteConfig.brand.shortDescription}
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-5 text-sm">
              <a
                href={siteConfig.social.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[#F3BCD0] hover:text-white transition-colors"
              >
                <InstagramIcon className="w-4 h-4" />
                <span>{siteConfig.social.instagramHandle}</span>
              </a>
              {siteConfig.contact.email && (
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="inline-flex items-center gap-1.5 text-[#F8F5ED]/80 hover:text-white transition-colors"
                >
                  <Mail className="w-4 h-4" strokeWidth={1.75} />
                  <span>{siteConfig.contact.email}</span>
                </a>
              )}
              {siteConfig.contact.phone && (
                <a
                  href={`tel:${siteConfig.contact.phone}`}
                  className="inline-flex items-center gap-1.5 text-[#F8F5ED]/80 hover:text-white transition-colors"
                >
                  <Phone className="w-4 h-4" strokeWidth={1.75} />
                  <span>{siteConfig.contact.phone}</span>
                </a>
              )}
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-4 grid grid-cols-2 gap-8">
            <div className="space-y-3">
              <h2 className="font-display text-sm font-semibold text-white">Collections</h2>
              <ul className="space-y-2 text-sm text-[#F8F5ED]/75">
                {footerCollectionLinks.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="hover:text-[#F3BCD0] transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-sm font-semibold text-white">Information</h2>
              <ul className="space-y-2 text-sm text-[#F8F5ED]/75">
                {footerInfoLinks.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="hover:text-[#F3BCD0] transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Marketplace Info & Legal Note */}
          <div className="md:col-span-3 space-y-3">
            <h2 className="font-display text-sm font-semibold text-white">Where to Buy</h2>
            <p className="text-xs sm:text-sm text-[#F8F5ED]/75 leading-relaxed">
              Every listed product redirects directly to its official Amazon or Flipkart listing.
            </p>
            {(siteConfig.marketplaces.amazonStoreUrl ||
              siteConfig.marketplaces.flipkartStoreUrl) && (
              <div className="flex flex-wrap gap-3 text-xs font-semibold">
                {siteConfig.marketplaces.amazonStoreUrl && (
                  <a
                    href={siteConfig.marketplaces.amazonStoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4 text-[#F0E1A3] hover:text-white"
                  >
                    Amazon Store
                  </a>
                )}
                {siteConfig.marketplaces.flipkartStoreUrl && (
                  <a
                    href={siteConfig.marketplaces.flipkartStoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4 text-[#F3BCD0] hover:text-white"
                  >
                    Flipkart Store
                  </a>
                )}
              </div>
            )}
            <p className="text-xs text-[#F8F5ED]/55 leading-relaxed pt-1">
              {siteConfig.marketplaces.disclaimer}
            </p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#F8F5ED]/55">
          <p>
            &copy; {siteConfig.copyrightYear} {siteConfig.brand.name}. All rights reserved.
          </p>
          <p>Independent product catalogue &mdash; Amazon &amp; Flipkart partner links.</p>
        </div>
      </div>
    </footer>
  );
}
