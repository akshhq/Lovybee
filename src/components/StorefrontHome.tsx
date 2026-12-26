"use client";
import Link from "next/link";
import { ArrowRight } from "@/components/BrandIcons";
import { ProductCard } from "@/components/ProductCard";
import { HomeHero } from "@/components/HomeHero";
import { collectionHref, collectionLabels, orderedCategories } from "@/config/categories";
import { assetUrl } from "@/lib/assets";
import { useCatalog, CatalogueStatus } from "./LiveCatalog";
import { isProductPhoto } from "@/lib/productMedia";
import type { SubcategorySlug } from "@/types/catalog";
import styles from "@/app/home.module.css";

const collectionArt = { "lifestyle": "/images/home/bronze.webp", "skin-care-beauty": "/images/products/beauty-lifestyle/acne-patches/acne-patches-invisible-box.webp" };
const featuredIds = ["lb-3d-002", "lb-bl-002", "lb-3d-004", "lb-bl-005"];

// Add only confirmed arrivals and redacted, approved screenshots with full transcripts.
const arrivalIds: string[] = [];
const reviews: { src: string; transcript: string }[] = [];

// Curated shortcuts, not a second taxonomy. Holders need a standalone photo.
// Lip Balms, Idols, Fragrances, Anime Figurines and Figurines have no listings yet.
const shortcuts: { type: SubcategorySlug; id: string }[] = [
  { type: "lamps-lighting", id: "lb-3d-001" },
  { type: "acne-patches", id: "lb-bl-002" },
  { type: "gaming-accessories", id: "lb-3d-005" },
  { type: "keychains", id: "lb-bl-005" },
  { type: "home-decor", id: "lb-3d-007" },
];

export function StorefrontHome() {
  const {products:source,enabled}=useCatalog();
  const products = source.filter((p) => isProductPhoto(p.featuredImage));
  const select = (ids: string[]) => ids.flatMap((id) => products.filter((p) => p.id === id));
  const picks = (enabled ? products.filter(p=>p.featured).slice(0,4) : select(featuredIds).filter((p) => p.featured));
  const arrivals = (enabled ? products.slice(0,8) : select(arrivalIds)).filter((p) => !picks.includes(p)).slice(0,4);
  const pack = products.find((p) => enabled?p.subcategory==="acne-patches":p.id === "lb-bl-002");
  const types = (enabled?orderedCategories.flatMap(c=>c.subcategories.flatMap(s=>{const found=products.find(p=>p.subcategory===s.slug);return found?[{id:found.id,type:s.slug}]:[];})):shortcuts).flatMap(({ id, type }) => {
    const item = products.find((p) => p.id === id && p.subcategory === type);
    if (!item) return [];
    return [{
      label: collectionLabels[type],
      href: collectionHref(item.category, type),
      // Reuse the two beauty photos already on this page.
      image: !enabled && item.id.startsWith("lb-3d-") ? `/images/home/${id}.webp` : item.featuredImage.src,
      type,
    }];
  });

  return (
    <div className={styles.home}>
      <HomeHero packPhoto={pack?.featuredImage.src} />
      <CatalogueStatus/>

      <div className={styles.content}>
        <section aria-labelledby="collections">
          <h2 id="collections">Discover Lovy Bee</h2>
          <p className={styles.value}>Skin care and beauty essentials, plus lifestyle pieces designed for everyday living.</p>
          <div className={styles.collections}>
            {orderedCategories.map((category) => (
              <Link key={category.slug} href={category.href} className={styles.collection} data-theme={category.theme}>
                <img
                  src={assetUrl((enabled?products.find(p=>p.category===category.slug)?.featuredImage.src:undefined)??collectionArt[category.slug])}
                  alt="" width={category.theme==="beauty"?1254:1440} height={category.theme==="beauty"?1254:720} loading="lazy"
                />
                <h3>{category.name}</h3>
                <span>Explore <ArrowRight /></span>
              </Link>
            ))}
          </div>
        </section>

        {picks.length > 0 && (
          <section aria-labelledby="featured">
            <h2 id="featured">Featured Picks</h2>
            <div className={styles.picks}>
              {picks.map((p) => <ProductCard key={p.id} product={p} />)}
            </div><div className={styles.seeAll}><Link className="btn btn-line" href="/shop/">Explore all products <ArrowRight /></Link></div>
          </section>
        )}

        {types.length > 0 && (
          <section aria-labelledby="types">
            <h2 id="types">Shop by Product Type</h2>
            <div className={styles.types}>
              {types.map(({ label, href, image, type }) => (
                <Link key={href} href={href} data-type={type}>
                  <img src={assetUrl(image)} alt="" loading="lazy" />
                  {label}
                </Link>
              ))}
            </div>
          </section>
        )}

        {arrivals.length > 0 && (
          <section aria-labelledby="arrivals">
            <h2 id="arrivals">Fresh Arrivals</h2>
            <div className={styles.arrivals}>
              {arrivals.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}

        {reviews.length > 0 && (
          <section aria-labelledby="reviews">
            <h2 id="reviews">Customer Reviews</h2>
            <div className={styles.reviews}>
              {reviews.map(({ src, transcript }) => (
                <figure key={src}>
                  <img src={assetUrl(src)} alt="" loading="lazy" />
                  <figcaption><details><summary>Read review</summary>{transcript}</details></figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        <section className={styles.custom} aria-labelledby="custom">
          <img
            src={assetUrl("/images/products/3d-creations/lamps-lighting/botanical-leaf-lamp-03.webp")}
            alt="The printed leaf pattern on a Botanical Leaf lamp" loading="lazy"
          />
          <div>
            <h2 id="custom">Custom 3D Prints</h2>
            <p>Tell us about your idea. Include dimensions, quantity, your deadline and any reference images so we can discuss what’s possible.</p>
            <Link className="btn" href="/contact/">
              Request a Custom 3D Print <span className="btn-disc"><ArrowRight /></span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
