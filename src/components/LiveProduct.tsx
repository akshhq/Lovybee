"use client";
import Link from "next/link";

import {Suspense} from "react";
import {useSearchParams} from "next/navigation";
import {useCatalog,CatalogueStatus} from "./LiveCatalog";
import {ProductDetailView} from "./ProductDetailView";
import type {Offer} from "../lib/woocommerce";
import type {Product} from "../types/catalog";
function Content({oldSlug,originalSku,original,related=[],frames={},initialOffers}:{initialOffers?:Record<string,Offer>;oldSlug?:string;originalSku?:string;original?:Product;related?:Product[];frames?:Record<string,string[]>}){
  const {products,enabled,status}=useCatalog();const params=useSearchParams();
  if(!enabled&&original)return <ProductDetailView product={original} relatedProducts={related} frames={frames}/>;
  if(enabled&&status!=="ready"&&oldSlug){
    const previous=products.find(p=>original?.wooId ? p.wooId===original.wooId : originalSku ? p.sku===originalSku : p.wooSlug===oldSlug)??original;
    return <><CatalogueStatus/>{previous&&<ProductDetailView product={previous} initialOffers={status==="loading"?initialOffers:undefined} relatedProducts={related} frames={frames}/>}</>;
  }
  const id=params.get("id");
  const matches=enabled ? products.filter(p=>{
    if(!oldSlug)return String(p.wooId)===id;
    return original?.wooId ? p.wooId===original.wooId && p.sku===original.sku : originalSku ? p.sku===originalSku : p.wooSlug===oldSlug;
  }) : [];
  const product=matches.length===1 ? matches[0] : undefined;
  const option=params.get("variant");
  if(product && option && !product.variants?.some(v=>v.id===option)) {
    return <section className="mx-auto max-w-4xl p-10">
      <h1>Option unavailable</h1>
      <Link href={"/product/?id="+product.wooId} className="underline">Choose another option</Link>
    </section>;
  }
  if(!product)return <section className="mx-auto max-w-4xl p-10"><h1>Product unavailable</h1><p>This item is not in the current catalogue.</p><Link href="/shop/" className="btn mt-4">Browse all products</Link></section>;
  return <ProductDetailView key={product.id} product={product} relatedProducts={products.filter(p=>p.id!==product.id&&p.category===product.category).slice(0,4)} frames={frames}/>;
}
export function LiveProduct(props:Parameters<typeof Content>[0]){return <Suspense fallback={props.original?<ProductDetailView product={props.original} initialOffers={props.initialOffers} relatedProducts={props.related??[]} frames={props.frames??{}}/>:<CatalogueStatus/>}><Content {...props}/></Suspense>;}
