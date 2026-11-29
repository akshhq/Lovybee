import { ExternalLink, ShoppingBag } from "lucide-react";
import { InstagramIcon } from "./BrandIcons";
import { siteConfig } from "@/config/site";

interface MarketplaceButtonsProps {
  productName: string;
  amazonUrl?: string;
  flipkartUrl?: string;
}

export function MarketplaceButtons({
  productName,
  amazonUrl,
  flipkartUrl,
}: MarketplaceButtonsProps) {
  const hasAmazon = Boolean(amazonUrl);
  const hasFlipkart = Boolean(flipkartUrl);

  return (
    <div className="space-y-3">
      {hasAmazon || hasFlipkart ? (
        <div className="flex flex-col sm:flex-row gap-3">
          {hasAmazon && (
            <a
              href={amazonUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Buy ${productName} on Amazon (opens in new tab)`}
              className="flex-1 inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-[#252525] text-white text-sm font-semibold hover:bg-[#111111] transition-all shadow-sm active:scale-[0.99]"
            >
              <ShoppingBag className="w-4 h-4 text-[#FF9900]" aria-hidden="true" />
              <span>Buy on Amazon</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
            </a>
          )}
          {hasFlipkart && (
            <a
              href={flipkartUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Buy ${productName} on Flipkart (opens in new tab)`}
              className="flex-1 inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-[#2874F0] text-white text-sm font-semibold hover:bg-[#1E60CC] transition-all shadow-sm active:scale-[0.99]"
            >
              <ShoppingBag className="w-4 h-4 text-[#FFE500]" aria-hidden="true" />
              <span>Buy on Flipkart</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
            </a>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-soft)] p-4 sm:p-5 space-y-2.5">
          <p className="text-sm font-semibold text-[var(--ink)]">
            Marketplace links are being updated
          </p>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
            Direct Amazon and Flipkart listing links for this product will appear here as soon as
            they are linked. Reach out on Instagram for current availability.
          </p>
          <a
            href={siteConfig.social.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-semibold hover:opacity-90 transition-opacity"
          >
            <InstagramIcon className="w-3.5 h-3.5" />
            <span>Enquire on {siteConfig.social.instagramHandle}</span>
          </a>
        </div>
      )}

      <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
        {siteConfig.marketplaces.disclaimer}
      </p>
    </div>
  );
}
