import { Mail, Phone } from "lucide-react";
import { InstagramIcon } from "./BrandIcons";
import Link from "next/link";
import { footerCollectionLinks, footerQuickLinks } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { assetUrl } from "@/lib/assets";

export function Footer() {
  return (
    <footer className="bg-[#252525] text-[#F9F4F6] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <img
                src={assetUrl(siteConfig.brand.logo.src)}
                alt={siteConfig.brand.logo.alt}
                width={48}
                height={48}
                className="w-12 h-12 rounded-full object-cover ring-2 ring-[#E89AB5]/50"
              />
              <div>
                <div className="font-display text-2xl font-semibold text-white">
                  Lovy<span className="text-[#E89AB5]">Bee</span>
                </div>
                <p className="text-xs tracking-[0.14em] uppercase text-[#E89AB5]">
                  {siteConfig.brand.tagline}
                </p>
              </div>
            </Link>
            <p className="text-sm text-white/75 leading-relaxed max-w-sm">
              {siteConfig.brand.shortDescription}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={siteConfig.social.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-[#E89AB5] hover:text-[#252525] text-xs font-semibold transition-colors"
              >
                <InstagramIcon className="w-4 h-4" />
                <span>{siteConfig.social.instagramHandle}</span>
              </a>
              {siteConfig.marketplaces.amazonStoreUrl && (
                <a
                  href={siteConfig.marketplaces.amazonStoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-full border border-white/20 hover:border-[#E89AB5] text-xs font-semibold transition-colors"
                >
                  Amazon Store
                </a>
              )}
              {siteConfig.marketplaces.flipkartStoreUrl && (
                <a
                  href={siteConfig.marketplaces.flipkartStoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-full border border-white/20 hover:border-[#E89AB5] text-xs font-semibold transition-colors"
                >
                  Flipkart Store
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="font-display text-base font-semibold text-white">Explore</h2>
            <ul className="space-y-2 text-sm text-white/75">
              {footerQuickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-[#E89AB5] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Collections */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="font-display text-base font-semibold text-white">Collections</h2>
            <ul className="space-y-2 text-sm text-white/75">
              {footerCollectionLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-[#E89AB5] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Marketplace Note */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="font-display text-base font-semibold text-white">Connect</h2>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <a
                  href={siteConfig.social.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-[#E89AB5] transition-colors"
                >
                  <InstagramIcon className="w-4 h-4 text-[#E89AB5]" />
                  <span>Instagram: {siteConfig.social.instagramHandle}</span>
                </a>
              </li>
              {siteConfig.contact.email && (
                <li>
                  <a
                    href={`mailto:${siteConfig.contact.email}`}
                    className="inline-flex items-center gap-2 hover:text-[#E89AB5] transition-colors"
                  >
                    <Mail className="w-4 h-4 text-[#E89AB5]" />
                    <span>{siteConfig.contact.email}</span>
                  </a>
                </li>
              )}
              {siteConfig.contact.phone && (
                <li>
                  <a
                    href={`tel:${siteConfig.contact.phone}`}
                    className="inline-flex items-center gap-2 hover:text-[#E89AB5] transition-colors"
                  >
                    <Phone className="w-4 h-4 text-[#E89AB5]" />
                    <span>{siteConfig.contact.phone}</span>
                  </a>
                </li>
              )}
            </ul>
            <p className="text-xs text-white/60 leading-relaxed pt-2 border-t border-white/10">
              {siteConfig.marketplaces.disclaimer}
            </p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>
            &copy; {siteConfig.copyrightYear} {siteConfig.brand.name}. All rights reserved.
          </p>
          <p>
            Official Brand Catalogue &mdash; Purchases completed on Amazon &amp; Flipkart.
          </p>
        </div>
      </div>
    </footer>
  );
}
