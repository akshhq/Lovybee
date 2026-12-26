"use client";
import Link from "next/link";
import {Suspense} from "react";
import {useSearchParams} from "next/navigation";
import {useCatalog,CatalogueStatus} from "./LiveCatalog";
import {ProductDetailView} from "./ProductDetailView";
import type {Product} from "../types/catalog";
function Content({oldSlug,original,related=[],frames=[]}:{oldSlug?:string;original?:Product;related?:Product[];frames?:string[]}){
  const {products,enabled,status}=useCatalog();const params=useSearchParams();
  if(!enabled&&original)return <ProductDetailView product={original} relatedProducts={related} frames={frames}/>;
  if(enabled&&status!=="ready")return <CatalogueStatus/>;
  const id=params.get("id"),product=enabled?products.find(p=>oldSlug?p.wooSlug===oldSlug:!!id&&String(p.wooId)===id):undefined;
  if(!product)return <section className="mx-auto max-w-4xl p-10"><h1>Product unavailable</h1><p>This item is not in the current catalogue.</p><Link href="/shop/" className="btn mt-4">Browse all products</Link></section>;
  return <ProductDetailView key={product.id} product={product} relatedProducts={products.filter(p=>p.id!==product.id&&p.category===product.category).slice(0,4)} frames={[]}/>;
}
export function LiveProduct(props:Parameters<typeof Content>[0]){return <Suspense fallback={props.original?<ProductDetailView product={props.original} relatedProducts={props.related??[]} frames={props.frames??[]}/>:<CatalogueStatus/>}><Content {...props}/></Suspense>;}
