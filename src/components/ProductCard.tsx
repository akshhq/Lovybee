"use client";
import Link from "next/link";
import {useState} from "react";
import {assetUrl} from "@/lib/assets";
import {isProductPhoto,mainPhoto} from "@/lib/productMedia";
import {getSubcategoryName} from "@/lib/catalog";
import type {Product} from "@/types/catalog";
import {CardPurchase,CardWish} from "./Shopping";
import styles from "./ProductCard.module.css";

export function ProductCard({product}:{product:Product}){
  const [selected,setSelected]=useState(product.variants?.[0]?.id??"");
  const variant=product.variants?.find(v=>v.id===selected);
  const chosenPhoto=variant?.imageIndex!==undefined?product.images[variant.imageIndex]:undefined;
  const photo=chosenPhoto&&isProductPhoto(chosenPhoto)?chosenPhoto:mainPhoto(product);
  const href="/products/"+product.slug+"/"+(variant?"?variant="+encodeURIComponent(variant.id):"");
  return <article className={styles.card} data-category={product.category}>
    <div className={styles.visual}>
      {photo?<Link className={styles.imageLink} href={href} aria-label={product.name}>
        <img src={assetUrl(photo.src)} alt={photo.alt} loading="lazy" decoding="async"/>
      </Link>:<div className={styles.placeholder}><span>LOVY BEE</span><small>Product photography pending</small></div>}
      <CardWish slug={product.slug} option={selected}/>
      {product.badge&&<span className={styles.badge}>{product.badge}</span>}
    </div>
    <div className={styles.info}>
      <span className={styles.category}>{getSubcategoryName(product.subcategory)}</span>
      <h3><Link href={href}>{product.name}</Link></h3>
      {product.variants?.length?<label className={styles.options}><span>Choose finish</span><select value={selected} aria-label={"Choose finish for "+product.name} onChange={e=>setSelected(e.target.value)}>{product.variants.map(v=><option key={v.id} value={v.id}>{v.name}</option>)}</select></label>:<span className={styles.single} aria-hidden="true"/>}
      <CardPurchase key={product.slug+"|"+selected} slug={product.slug} option={selected} href={href}/>
    </div>
  </article>;
}
