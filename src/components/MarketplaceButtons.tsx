import { assetUrl } from "@/lib/assets";
import { safeMarketplaceUrl } from "@/lib/marketplaces";
import styles from "./MarketplaceButtons.module.css";

interface MarketplaceButtonsProps {
  amazonUrl?: string;
  flipkartUrl?: string;
}

// Published brand artwork identifies the external marketplace, not an affiliation.
// Amazon: https://press.aboutamazon.com/logos
// Flipkart: https://commons.wikimedia.org/wiki/File:Flipkart_logo_(2026).svg
export function MarketplaceButtons({ amazonUrl, flipkartUrl }: MarketplaceButtonsProps) {
  const choices = [
    { id: "amazon" as const, name: "Amazon", href: safeMarketplaceUrl(amazonUrl, "amazon") ?? "https://www.amazon.in/" },
    { id: "flipkart" as const, name: "Flipkart", href: safeMarketplaceUrl(flipkartUrl, "flipkart") ?? "https://www.flipkart.com/" },
  ];
  return (
    <div className={styles.marketplace} role="group" aria-label="Marketplace websites">
      {choices.map(({id, name, href}) => (
        <a key={id} className={styles.marketButton} data-marketplace={id}
          href={href} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer"
          aria-label={`${name} (opens in a new tab)`}>
          <img className={styles.logo} src={assetUrl(`/images/marketplaces/${id}.png`)} alt={name} width={100} height={30} />
          <svg className={styles.arrow} viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M5 11 11 5M5 5h6v6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </a>
      ))}
    </div>
  );
}
