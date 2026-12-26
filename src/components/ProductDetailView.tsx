"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ProductPurchase, SaveChoice } from "./Shopping";
import { categoryConfigs, collectionHref } from "@/config/categories";
import { assetUrl } from "@/lib/assets";
import { getSubcategoryName } from "@/lib/catalog";
import { galleryImages, isProductPhoto } from "@/lib/productMedia";
import { buildContextualImageAlt } from "@/lib/seo";
import type { Product } from "@/types/catalog";
import { ArrowRight } from "./BrandIcons";
import { Breadcrumbs } from "./Breadcrumbs";
import { MarketplaceButtons } from "./MarketplaceButtons";
import { ProductGallery } from "./ProductGallery";
import { ProductGrid } from "./ProductGrid";
import styles from "./ProductDetail.module.css";

interface ProductDetailViewProps {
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

export function ProductDetailView({ product, relatedProducts, frames }: ProductDetailViewProps) {
  const category = categoryConfigs[product.category];
  const type = getSubcategoryName(product.subcategory);
  const is3D = product.category === "lifestyle";
  const [photo, setPhoto] = useState<{ option?: string; index: number }>();
  const [artworkOpen, setArtworkOpen] = useState(false);
  const [choice, setChoice] = useState(product.variants?.[0]?.id);
  const variant = product.variants?.find(v => v.id === choice) ?? product.variants?.[0];
  const images = galleryImages(product);
  const photos = images.filter(isProductPhoto);
  const detail = photos.at(-1);
  const detailAlt = detail
    ? buildContextualImageAlt(detail, images.indexOf(detail), images.length, images)
    : "";
  const specs = product.specifications?.filter((spec) => spec.label !== "Colours" || !product.variants?.length);
  const fallback = (
    <MarketplaceButtons
      productName={product.name}
      amazonUrl={variant?.amazonUrl ?? product.amazonUrl}
      flipkartUrl={variant?.flipkartUrl ?? product.flipkartUrl}
    />
  );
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
        { label: type, href: collectionHref(product.category, product.subcategory) },
        { label: product.name },
      ]} />

      <section className={styles.intro}>
        <header className={styles.heading}>
          <p className="label">{type}</p>
          <h1>{product.name}</h1>
        </header>

        <div className={styles.media}>
          {photos.length > 0 ? <>{gallery}{variant && !exactPhoto && <p className={styles.photoNote}>Representative product photo. Selected finish: {variant.name}.</p>}</> : (
            <details className={styles.artwork} onToggle={(event) => setArtworkOpen(event.currentTarget.open)}>
              <summary>View product artwork</summary>
              {artworkOpen && images.length > 0 && gallery}
            </details>
          )}
        </div>

        <div className={styles.order}>
          <p className={styles.summary}>{product.shortDescription}</p>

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

          <div className={styles.purchase}>
            <ProductPurchase key={variant?.id ?? product.slug} slug={product.slug} option={variant?.id ?? ""} fallback={fallback} />
            <SaveChoice slug={product.slug} option={variant?.id ?? ""} />
          </div>
        </div>
      </section>

      <section className={styles.details} aria-labelledby="product-details">
        <div>
          <h2 id="product-details">Product Details</h2>
          {product.sku && <p>SKU · {product.sku}</p>}
          {product.detailedDescription !== product.shortDescription && <p>{product.detailedDescription}</p>}
          <ul>
            {product.keyFeatures.map((feature) => <li key={feature}>{feature}</li>)}
          </ul>
          {product.usageInfo && (
            <>
              <h3 className="label mt-7 mb-2">Use &amp; care</h3>
              <p>{product.usageInfo}</p>
            </>
          )}
          <p className="mt-5"><Link href="/contact/" className="underline underline-offset-4">Ask about delivery and returns</Link></p>
          {is3D && (
            <Link className={styles.custom} href="/contact/?type=custom">
              Request a Custom 3D Print <ArrowRight />
            </Link>
          )}
        </div>
        <div className={styles.notes}>
          {specs?.length ? (
            <dl>
              {specs.map(({ label, value }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {photos.length > 1 && detail && (
            <figure>
              <img src={assetUrl(detail.src)} alt={detailAlt} loading="lazy" />
              {detail.label && <figcaption className="label">{detail.label}</figcaption>}
            </figure>
          )}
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
