"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ProductPurchase } from "./Shopping";
import { MarketplaceButtons } from "./MarketplaceButtons";
import { buyingNote } from "@/lib/buying";
import { categoryConfigs, categoryHref, collectionHref } from "@/config/categories";
import { getActiveSubcategories, getSubcategoryName } from "@/lib/catalog";
import { galleryImages, isProductPhoto } from "@/lib/productMedia";
import type { Product } from "@/types/catalog";
import { ArrowRight } from "./BrandIcons";
import { Breadcrumbs } from "./Breadcrumbs";

import { ProductGallery } from "./ProductGallery";
import { ProductGrid } from "./ProductGrid";
import styles from "./ProductDetail.module.css";

import type { Offer } from "@/lib/woocommerce";
import { money } from "@/lib/woocommerce";

interface ProductDetailViewProps {
  initialOffers?: Record<string,Offer>;
  product: Product;
  relatedProducts: Product[];
  frames: Record<string,string[]>;
}

function VariantLink({ product, select }: {
  product: Product;
  select: (id: string) => void;
}) {
  const id = useSearchParams().get("variant") ?? product.variants?.[0]?.id;
  useEffect(() => {
    if (id && product.variants?.some(v => v.id === id)) select(id);
  }, [id, select, product.variants]);
  return null;
}

export function ProductDetailView({ product, relatedProducts, frames, initialOffers }: ProductDetailViewProps) {
  const category = categoryConfigs[product.category];
  const type = getSubcategoryName(product.subcategory);
  const guide = getActiveSubcategories(product.category).some(c => c.slug === product.subcategory)
    ? categoryHref(product.subcategory) : collectionHref(product.category,product.subcategory);
  const note = buyingNote(product);
  const is3D = product.category === "lifestyle";
  const [photo, setPhoto] = useState<{ option?: string; index: number }>();
  const [artworkOpen, setArtworkOpen] = useState(false);
  const [choice, setChoice] = useState(product.variants?.[0]?.id);
  const variant = product.variants?.find(v => v.id === choice) ?? product.variants?.[0];
  const images = galleryImages(product);
  const photos = images.filter(isProductPhoto);
  const specs = product.specifications?.filter((spec) => spec.label !== "Colours" || !product.variants?.length);
  const enquiry = new URLSearchParams({item:product.slug});
  if (variant) enquiry.set("variant", variant.id);
  const linkedImage = product.images[variant?.imageIndex ?? -1];
  const exactPhoto = !!linkedImage && isProductPhoto(linkedImage);
  const initialPhoto = exactPhoto ? Math.max(0, images.indexOf(linkedImage)) : 0;

  const gallery = (
    <ProductGallery
      key={variant?.id ?? product.id}
      images={images}
      productName={product.name}
      activeIndex={photo && photo.option === choice && photo.index < images.length ? photo.index : initialPhoto}
      onSelectIndex={index => setPhoto({ option: choice, index })}
      frames={is3D && photos.length ? frames[product.id+(variant?"/"+variant.id:"")]??[] : []}
    />
  );

  return (
    <article className={styles.page} data-theme={category.theme}>
      <Suspense fallback={null}><VariantLink product={product} select={setChoice} /></Suspense>
      <Breadcrumbs items={[
        { label: "Home", href: "/" },
        { label: category.name, href: category.href },
        { label: type, href: guide },
        { label: product.name },
      ]} />

      <section className={styles.intro}>
        <div className={styles.media}>
          {photos.length > 0 ? <>{gallery}{variant && !exactPhoto && <p className={styles.photoNote}>Representative product photo. Selected finish: {variant.name}.</p>}</> : (
            <details className={styles.artwork} onToggle={(event) => setArtworkOpen(event.currentTarget.open)}>
              <summary>View product artwork</summary>
              {artworkOpen && images.length > 0 && gallery}
            </details>
          )}
        </div>

        <div className={styles.order}>
          <header className={styles.heading}>
            <Link href={collectionHref(product.category,product.subcategory)} className="label">{type}</Link>
            <h1>{product.name}</h1>
            {product.rating && (
              <p className={styles.rating}>
                <span aria-hidden="true">★</span> {product.rating.average} / 5 · {product.rating.count} {product.rating.count===1?"review":"reviews"}
              </p>
            )}
          </header>
          <ProductPurchase initialOffer={initialOffers?.[`woo-${product.wooId}|${variant?.id ?? ""}`]} key={variant?.id ?? product.slug} slug={product.slug} option={variant?.id ?? ""} marketplace={
            <MarketplaceButtons amazonUrl={variant ? variant.amazonUrl : product.amazonUrl} flipkartUrl={variant ? variant.flipkartUrl : product.flipkartUrl} />
          }>
            {product.relatedChoices && (
              <nav aria-label={product.choiceLabel}>
                <p className="label mb-2">{product.choiceLabel}</p>
                <div className="flex flex-wrap gap-2">
                  {product.relatedChoices.map(({slug,label}) => (
                    <Link key={slug} href={"/products/"+slug+"/"} className={styles.option}
                      aria-current={slug === product.slug ? "page" : undefined}>{label}</Link>
                  ))}
                </div>
              </nav>
            )}
            {product.variants?.length ? (
              <fieldset>
                <legend className="label mb-2">
                  {product.optionLabel??"Colour"} <span className={styles.selection} aria-live="polite">{variant?.name}</span>
                </legend>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className={styles.option}
                      aria-pressed={option.id === variant?.id}
                      aria-label={option.name}
                      title={option.name}
                      onClick={() => {
                        setChoice(option.id);
                        setPhoto(undefined);
                        const url = new URL(window.location.href);
                        url.searchParams.set("variant", option.id);
                        window.history.replaceState(null, "", url);
                      }}
                    >
                      {option.swatchHex && (
                        <span aria-hidden="true" style={{ backgroundColor: option.swatchHex }} />
                      )}
                      <span className={option.swatchHex ? styles.swatchName : undefined}>{option.name}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
            ) : product.availableColours?.length ? (
              <p><span className="label mr-3">Finish</span>{product.availableColours.join(", ")}</p>
            ) : null}
          </ProductPurchase>

          {initialOffers && product.variants?.length && <ul aria-label="Current store prices">
            {product.variants.map(v => {
              const current = initialOffers[`woo-${product.wooId}|${v.id}`];
              return current?.available ? <li key={v.id}>{v.name} · {money(current.price)} · In stock</li> : null;
            })}
          </ul>}
          <p className={styles.summary}>{product.shortDescription}</p>
          {product.keyFeatures.length>0 && (
            <ul className={styles.features}>
              {product.keyFeatures.map(feature=><li key={feature}>{feature}</li>)}
            </ul>
          )}
          <section className={styles.details} aria-label="More information">
            {(product.sku || specs?.length || (product.detailedDescription && product.detailedDescription!==product.shortDescription)) && (
              <details open>
                <summary>Product Details</summary>
                {product.detailedDescription!==product.shortDescription && <p>{product.detailedDescription}</p>}
                <dl>
                  {specs?.map(({label,value})=>(
                    <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                  ))}
                  {product.sku && <div><dt>SKU</dt><dd>{product.sku}</dd></div>}
                </dl>
              </details>
            )}
            <details>
              <summary>How do I choose?</summary>
              {note && <p>{note}</p>}
              <p><Link className="underline" href={guide}>Compare {type}</Link></p>
            </details>
            {product.usageInfo && <details>
              <summary>Use &amp; care</summary>
              <p>{product.usageInfo}</p>
            </details>}
            <details>
              <summary>Delivery &amp; returns</summary>
              <p><Link href={"/contact/?"+enquiry.toString()}>Ask us about delivery to your PIN code and return options for this item.</Link> <Link href="/shipping-returns/">Shipping &amp; returns</Link></p>
            </details>
            {is3D && <details>
              <summary>Custom 3D printing</summary>
              <p>Tell us the size, quantity and finish you have in mind so we can check what’s possible.</p>
              <Link className={styles.custom} href={"/contact/?type=custom&"+enquiry.toString()}>
                Request a Custom 3D Print <ArrowRight />
              </Link>
            </details>}
          </section>
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <section className={styles.related}>
          <h2>More in {category.name}</h2>
          <ProductGrid products={relatedProducts} />
        </section>
      )}
    </article>
  );
}
