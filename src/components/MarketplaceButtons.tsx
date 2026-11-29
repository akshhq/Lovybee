import { ExternalLink } from "lucide-react";
import { siteConfig } from "@/config/site";
import { InstagramIcon } from "./BrandIcons";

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
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#2B2426] text-white text-sm font-semibold hover:bg-[#191415] transition-colors"
            >
              <span>Buy on Amazon</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-80" strokeWidth={1.75} aria-hidden="true" />
            </a>
          )}
          {hasFlipkart && (
            <a
              href={flipkartUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Buy ${productName} on Flipkart (opens in new tab)`}
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#2874F0] text-white text-sm font-semibold hover:bg-[#1E60CC] transition-colors"
            >
              <span>Buy on Flipkart</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-80" strokeWidth={1.75} aria-hidden="true" />
            </a>
          )}
        </div>
      ) : (
        <div className="border-l-2 border-[var(--accent)] pl-4 py-1 space-y-2.5">
          <p className="text-sm font-semibold text-[var(--ink)]">
            Marketplace links coming soon
          </p>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
            Amazon and Flipkart links for this item are not live yet. Message us on Instagram to
            check current availability.
          </p>
          <a
            href={siteConfig.social.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[var(--accent)] transition-colors"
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
