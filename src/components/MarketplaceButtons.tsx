import { ArrowUpRight, InstagramIcon } from "@/components/BrandIcons";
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
    <div className="space-y-4">
      {hasAmazon || hasFlipkart ? (
        <div className="flex flex-col gap-3 sm:flex-row">
          {hasAmazon && (
            <a
              href={amazonUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Buy ${productName} on Amazon (opens in a new tab)`}
              className="btn group flex-1"
            >
              <span>Buy on Amazon</span>
              <span className="btn-disc" aria-hidden="true">
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.35} />
              </span>
            </a>
          )}
          {hasFlipkart && (
            <a
              href={flipkartUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Buy ${productName} on Flipkart (opens in a new tab)`}
              className="btn btn-line group flex-1"
            >
              <span>Buy on Flipkart</span>
              <span className="btn-disc" aria-hidden="true">
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.35} />
              </span>
            </a>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          <a
            href={siteConfig.social.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn group w-full"
          >
            <span className="inline-flex items-center gap-2.5">
              <InstagramIcon /> Enquire on Instagram
            </span>
            <span className="btn-disc" aria-hidden="true">
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.35} />
            </span>
          </a>
          <p className="text-sm text-ink-soft">
            Message {siteConfig.social.instagramHandle} for price and availability.
          </p>
        </div>
      )}

      {(hasAmazon || hasFlipkart) && (
        <p className="text-sm text-ink-soft">{siteConfig.marketplaces.disclaimer}</p>
      )}
    </div>
  );
}
