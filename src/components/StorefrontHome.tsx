"use client";
import {useRef,useState} from "react";
import Link from "next/link";
import { ArrowRight } from "@/components/BrandIcons";
import { ProductCard } from "@/components/ProductCard";
import { HomeHero } from "@/components/HomeHero";
import { collectionHref, collectionLabels, orderedCategories } from "@/config/categories";
import { assetUrl } from "@/lib/assets";
import { useCatalog, CatalogueStatus } from "./LiveCatalog";
import { isProductPhoto } from "@/lib/productMedia";
import { isDashboardIdol } from "@/lib/catalog";
import { selectShelves } from "@/lib/shelves";
import styles from "@/app/home.module.css";

const reviews: { src: string; transcript: string }[] = [];

function ReviewGallery(){
  const [current,setCurrent]=useState(0);
  const zoom=useRef<HTMLDialogElement>(null);
  const review=reviews[current];
  const move=(delta:number)=>setCurrent(index=>(index+delta+reviews.length)%reviews.length);
  if(!review)return null;
  return <section aria-labelledby="reviews">
    <h2 id="reviews">Customer Reviews</h2>
    <div className={styles.reviews} onKeyDown={e=>{
      if(e.key==="ArrowLeft")move(-1);
      if(e.key==="ArrowRight")move(1);
    }}>
      {reviews.length>1 && <button type="button" aria-label="Previous review" onClick={()=>move(-1)}>←</button>}
      <figure aria-live="polite">
        <button type="button" aria-label="Enlarge review" onClick={()=>zoom.current?.showModal()}>
          <img src={assetUrl(review.src)} alt="" loading="lazy"/>
        </button>
        <figcaption><details key={review.src}><summary>Read review</summary>{review.transcript}</details></figcaption>
      </figure>
      {reviews.length>1 && <button type="button" aria-label="Next review" onClick={()=>move(1)}>→</button>}
      <dialog ref={zoom} aria-label="Customer review">
        <button type="button" onClick={()=>zoom.current?.close()}>Close</button>
        <img src={assetUrl(review.src)} alt={review.transcript} loading="lazy"/>
      </dialog>
    </div>
  </section>;
}

const collectionArt = {
  lifestyle: "/images/home/bronze.webp",
  "skin-care-beauty": "/images/products/beauty-lifestyle/acne-patches/acne-patches-invisible-box.webp",
};

export function StorefrontHome() {
  const {products:source,shelves}=useCatalog();
  const products = source.filter((p) => isProductPhoto(p.featuredImage));
  const {arrivals,best} = selectShelves(products,shelves);
  const picks = best.length ? best.slice(0,4) : products.filter(p=>p.featured && !arrivals.slice(0,4).includes(p)).slice(0,4);
  const types = orderedCategories.flatMap(category => category.subcategories.flatMap(({slug: type}) => {
    const item = products.find(p => p.subcategory === type);
    if (!item) return [];
    return [{
      label: collectionLabels[type],
      href: collectionHref(item.category, type),
      image: item.thumbnail ?? item.featuredImage.src,
      type,
    }];
  }));

  const idol=products.find(isDashboardIdol);
  if(idol)types.push({type:"home-decor",label:"Idols",href:collectionHref("lifestyle","home-decor")+"&group=idols",image:idol.thumbnail??idol.featuredImage.src});

  return (
    <div className={styles.home}>
      <HomeHero />
      <CatalogueStatus/>

      <div className={styles.content}>
        <section aria-labelledby="collections">
          <h2 id="collections">Shop the collections</h2>
          <div className={styles.collections}>
            {orderedCategories.map((category) => (
              <Link key={category.slug} href={category.href} className={styles.collection} data-theme={category.theme}>
                <img
                  src={assetUrl(collectionArt[category.slug])}
                  alt="" width={category.theme==="beauty"?1254:1440} height={category.theme==="beauty"?1254:720} loading="lazy"
                />
                <h3>{category.name}</h3>
                <span>Explore <ArrowRight /></span>
              </Link>
            ))}
          </div>
        </section>

        {arrivals.length > 0 && (
          <section aria-labelledby="arrivals">
            <div className={styles.sectionHead}>
              <h2 id="arrivals">Fresh Arrivals</h2>
              <Link href="/shop/?shelf=arrivals">View All Arrivals <ArrowRight /></Link>
            </div>
            <div className={styles.picks}>
              {arrivals.slice(0,4).map(p => <ProductCard key={p.id} product={p}/>)}
            </div>
          </section>
        )}

        {picks.length > 0 && (
          <section aria-labelledby="featured">
            <div className={styles.sectionHead}>
              <h2 id="featured">{best.length ? "Best Sellers" : "Featured Products"}</h2>
              <Link href="/shop/">All Pieces <ArrowRight /></Link>
            </div>
            <div className={styles.picks}>
              {picks.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}

        {types.length > 0 && (
          <section aria-labelledby="types">
            <h2 id="types">Shop by Product Type</h2>
            <div className={styles.types} aria-label="Product types" role="navigation">
              {types.map(({ label, href, image, type }) => (
                <Link key={href} href={href} data-type={type}>
                  <img src={assetUrl(image)} alt="" loading="lazy" />
                  {label}
                </Link>
              ))}
            </div>
          </section>
        )}

        <ReviewGallery/>

        <section className={styles.custom} aria-labelledby="custom">
          <img
            src={assetUrl("/images/catalogue/lamp-white-02.webp")}
            alt="White spiral vase table lamp" loading="lazy"
          />
          <div>
            <p className="label">Custom 3D printing</p>
            <h2 id="custom">Your idea, <span>in three dimensions.</span></h2>
            <p>Share a sketch, a reference or a few words about your idea. Tell us the size, quantity and deadline so we can explore what’s possible.</p>
            <Link className="btn btn-glow" href="/contact/?type=custom">
              Request a custom print <span className="btn-disc"><ArrowRight /></span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
