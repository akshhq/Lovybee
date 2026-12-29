"use client";
import Link from "next/link";
import {useRef,useState} from "react";
import {assetUrl} from "@/lib/assets";
import {isProductPhoto,mainPhoto} from "@/lib/productMedia";
import {productHref} from "@/lib/catalog";
import type {Product} from "@/types/catalog";
import {CardPurchase,CardWish} from "./Shopping";
import styles from "./ProductCard.module.css";

export function ProductCard({product}:{product:Product}){
  const [selected,setSelected]=useState(product.variants?.[0]?.id??"");
  const settle=useRef<number|undefined>(undefined);
  const last=useRef<{x:number;time:number}|null>(null);
  const variant=product.variants?.find(v=>v.id===selected);
  const chosenPhoto=variant?.imageIndex!==undefined?product.images[variant.imageIndex]:undefined;
  const photo=chosenPhoto&&isProductPhoto(chosenPhoto)?chosenPhoto:mainPhoto(product);
  const imageSrc=photo && assetUrl(chosenPhoto ? photo.src : product.thumbnail ?? photo.src);
  const href=productHref(product,variant?.id);
  return <article className={styles.card} data-category={product.category}>
    <div className={styles.visual}>
      {photo && imageSrc?<Link className={styles.imageLink} href={href} aria-label={product.name}
        onPointerDown={e=>{
          if(e.pointerType==="mouse")return;
          const rect=e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty("--tilt",e.clientX<rect.left+rect.width/2?"-6deg":"6deg");
          last.current={x:e.clientX,time:e.timeStamp};
        }}
        onPointerUp={e=>{if(e.pointerType!=="mouse")e.currentTarget.style.removeProperty("--tilt");}}
        onPointerCancel={e=>{last.current=null;e.currentTarget.style.removeProperty("--tilt");}}
        onPointerMove={e=>{
          if(!window.matchMedia("(prefers-reduced-motion:no-preference)").matches)return;
          const prev=last.current;
          last.current={x:e.clientX,time:e.timeStamp};
          if(!prev)return;
          const velocity=(e.clientX-prev.x)/Math.max(8,e.timeStamp-prev.time);
          const angle=Math.max(-8,Math.min(8,velocity*5));
          const target=e.currentTarget;
          target.style.setProperty("--tilt",angle+"deg");
          window.clearTimeout(settle.current);
          settle.current=window.setTimeout(()=>target.style.removeProperty("--tilt"),180);
        }}
        onPointerLeave={e=>{last.current=null;e.currentTarget.style.removeProperty("--tilt");}}
      >
        <img key={imageSrc} src={imageSrc}
          ref={node=>{if(node?.complete)node.dataset.ready="true";}}
          onLoad={event=>event.currentTarget.dataset.ready="true"}
          onError={event=>event.currentTarget.dataset.ready="true"} alt={photo.alt} loading="lazy" decoding="async"/>
      </Link>:<div className={styles.placeholder}><span>LOVY BEE</span><small>Product photography pending</small></div>}
      <CardWish slug={product.slug} option={selected}/>
    </div>
    <div className={styles.info}>
      <h3><Link href={href} title={product.name}>{product.name}</Link></h3>
      {product.rating && (
        <div className={styles.rating} role="img"
          aria-label={`${product.rating.average} out of 5 from ${product.rating.count} reviews`}>
          <span aria-hidden="true" className={styles.stars}>★★★★★<span style={{width:product.rating.average*20+"%"}}>★★★★★</span></span>
          <span aria-hidden="true">({product.rating.count})</span>
        </div>
      )}
      {product.variants?.length?<label className={styles.options}><span>{product.optionLabel ?? 'Choose finish'}</span><select value={selected} aria-label={(product.optionLabel ?? "Choose finish")+" for "+product.name} onChange={e=>setSelected(e.target.value)}>{product.variants.map(v=><option key={v.id} value={v.id}>{v.name}</option>)}</select></label>:<span className={styles.single} aria-hidden="true"/>}
      <CardPurchase key={product.slug+"|"+selected} slug={product.slug} option={selected} href={href}
        hasChoices={!!(product.variants?.length || product.relatedChoices?.length)} />
    </div>
  </article>;
}
