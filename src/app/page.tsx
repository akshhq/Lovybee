import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "@/components/BrandIcons";
import { HomeHero } from "@/components/HomeHero";
import { collectionHref, collectionLabels, orderedCategories } from "@/config/categories";
import { assetUrl } from "@/lib/assets";
import { getVisibleProducts } from "@/lib/catalog";
import { isProductPhoto } from "@/lib/productMedia";
import { buildPageMetadata } from "@/lib/seo";
import type { Product, SubcategorySlug } from "@/types/catalog";
import styles from "./home.module.css";

export const metadata = buildPageMetadata({
  title: "Lovy Bee — 3D Creations and Beauty & Lifestyle",
  description: "Explore Lovy Bee lamps, controller stands, acne patches and keychains, or enquire about a custom 3D print.",
  path: "/",
});

const collectionArt = { "3d-creations": "bronze", "beauty-lifestyle": "lilac" };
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

function Pick({ product }: { product: Product }) {
  return (
    <Link className={styles.pick} href={`/products/${product.slug}/`}>
      <div>
        <img src={assetUrl(product.featuredImage.src)} alt="" loading="lazy" />
      </div>
      <h3>{product.name} <ArrowUpRight /></h3>
    </Link>
  );
}

export default function HomePage() {
  const products = getVisibleProducts().filter((p) => isProductPhoto(p.featuredImage));
  const select = (ids: string[]) => ids.flatMap((id) => products.filter((p) => p.id === id));
  const picks = select(featuredIds).filter((p) => p.featured);
  const arrivals = select(arrivalIds).filter((p) => !picks.includes(p));
  const pack = products.find((p) => p.id === "lb-bl-002");
  const types = shortcuts.flatMap(({ id, type }) => {
    const item = products.find((p) => p.id === id && p.subcategory === type);
    if (!item) return [];
    return [{
      label: collectionLabels[type],
      href: collectionHref(item.category, type),
      // Reuse the two beauty photos already on this page.
      image: item.category === "3d-creations" ? `/images/home/${id}.webp` : item.featuredImage.src,
      type,
    }];
  });

  return (
    <div className={styles.home}>
      <HomeHero packPhoto={pack?.featuredImage.src} />

      <div className={styles.content}>
        <section aria-labelledby="collections">
          <h2 id="collections">Shop the two collections</h2>
          <div className={styles.collections}>
            {orderedCategories.map((category) => (
              <Link key={category.slug} href={category.href} className={styles.collection}>
                <img
                  src={assetUrl(`/images/home/${collectionArt[category.slug]}.webp`)}
                  alt="" width={1440} height={720} loading="lazy"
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
              {picks.map((p) => <Pick key={p.id} product={p} />)}
            </div>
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
              {arrivals.map((p) => <Pick key={p.id} product={p} />)}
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
            <h2 id="custom">Custom 3D Creations</h2>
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
