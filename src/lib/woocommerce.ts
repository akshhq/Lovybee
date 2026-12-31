import { getProductBySlug } from "./catalog";
import type { Product } from "../types/catalog";

export type Pick = { slug: string; option: string };
export type Line = Pick & { quantity: number };
export type Money = { paise: number };
export type Mapping = { id: number; parentId: number; sku: string; attributes?: string };
export type WooSettings = { origin: string; mapping: Record<string, Mapping>; products?: Record<string,Product> };
export type Offer = { price: Money; regularPrice?: Money; available: boolean; id: number; max: number };
export type Quote = { subtotal: Money; fingerprint: string; offers: Record<string, Offer>; checkoutUrl?: string };
export const keyFor = (p: Pick) => p.slug + "|" + p.option;
export function validPick(p: Pick, products?: Record<string,Product>): boolean {
  if (!p || typeof p.slug !== "string" || typeof p.option !== "string") return false;
  if (products && !Object.hasOwn(products, p.slug)) return false;
  const product = products ? products[p.slug] : getProductBySlug(p.slug);
  return !!product && (product.variants?.length
    ? product.variants.some(v => v.id === p.option) : p.option === "");
}
export function validQuantity(n: number) { return Number.isSafeInteger(n) && n >= 1 && n <= 99; }
function validId(n: number) { return Number.isSafeInteger(n) && n > 0 && n <= 2147483647; }
export function testStore(mode: string|undefined, origin: string|undefined, json: string|undefined, products?: Record<string, Product>): WooSettings|null {
  if (mode !== "test-checkout-link" || !origin || !json) return null;
  try {
    const u=new URL(origin);
    // Only an explicitly designated staging hostname, no paths, credentials, ports or production domain.
    if (u.protocol!=="https:" || !/^(test|staging)\.[a-z0-9.-]+\.[a-z]{2,}$/.test(u.hostname)
      || u.origin!==origin || u.username||u.password||u.port) return null;
    const raw=JSON.parse(json);
    if (!raw || Array.isArray(raw) || typeof raw!=="object") return null;
    const mapping: Record<string,Mapping> = Object.create(null), ids=new Set<number>(), skus=new Set<string>();
    for(const [key,value] of Object.entries(raw)) {
      const [slug,option,extra]=key.split("|");
      const m=value as Mapping;
      if(extra!==undefined || !validPick({slug,option},products) || !m || !validId(m.id)||!validId(m.parentId)
        || typeof m.sku!=="string" || !/^[a-zA-Z0-9._-]{1,80}$/.test(m.sku)
        || ids.has(m.id)||skus.has(m.sku.toLowerCase()) || (!!option && m.parentId===m.id) || (!option && m.parentId!==m.id))return null;
      ids.add(m.id);skus.add(m.sku.toLowerCase());mapping[key]=m;
    }
    if(!Object.keys(mapping).length || Object.keys(mapping).length>200)return null;
    return {origin,mapping,products};
  } catch {return null;}
}

export function money(m:Money) {
  if(!Number.isSafeInteger(m.paise)||m.paise<0)throw Error("Invalid price");
  return new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR"}).format(m.paise/100);
}
export type ProductResponse = {
  id:number; parent:number; sku:string; slug:string; type:string; is_purchasable:boolean; is_in_stock:boolean; is_on_backorder?:boolean;
  variations?:{id:number;attributes:{name:string;value:string}[]}[];
  is_password_protected:boolean; low_stock_remaining?:number|null; sold_individually?:boolean;
  add_to_cart?:{ maximum?:number; minimum?:number; multiple_of?:number };
  on_sale?:boolean;
  prices:{price:string;regular_price?:string;sale_price?:string;currency_code:string;currency_minor_unit:number};
  _links?:{up?:{href:string}[]};
};
// Bound decoded bytes as well as Content-Length (which may reflect compression).
export async function readStoreJson(response:Response, limit=512*1024):Promise<unknown>{
  const type=response.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if(!response.ok||response.redirected||type!=="application/json"||!response.body||
      Number(response.headers.get("content-length"))>limit)throw Error("Invalid store response");
  const reader=response.body.getReader(),decoder=new TextDecoder("utf-8",{fatal:true});
  let size=0,text="";
  try {
    for(;;){
      const {done,value}=await reader.read();
      if(done)break;
      size+=value.length;
      if(size>limit)throw Error("Oversized store response");
      text+=decoder.decode(value,{stream:true});
    }
    return JSON.parse(text+decoder.decode());
  } catch {
    await reader.cancel().catch(()=>{});
    throw Error("Invalid store response");
  }
}
async function get<T>(shop:WooSettings,path:string):Promise<T> {
  const r=await fetch(shop.origin+"/wp-json/wc/store/v1/"+path,{method:"GET",cache:"no-store",credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(12000),headers:{Accept:"application/json"}});
  return await readStoreJson(r) as T;
}
export function variationSignature(attributes: {name:string;value:string}[]|undefined): string {
  if(!Array.isArray(attributes)||!attributes.length||attributes.some(a=>typeof a?.name!=="string"||typeof a?.value!=="string"||!a.name.trim()||!a.value.trim()))return "";
  return JSON.stringify(attributes.map(a=>[a.name.trim().toLowerCase(),a.value.trim().toLowerCase()]).sort((a,b)=>a[0].localeCompare(b[0])));
}
export function parseOffer(shop:WooSettings,p:Pick,m:Mapping,item:ProductResponse):Offer {
  const expectedSlug=shop.products?.[p.slug]?.wooSlug??p.slug;
  if(!item||item.id!==m.id||item.sku!==m.sku || item.is_password_protected!==false
    || typeof item.is_purchasable!=="boolean"||typeof item.is_in_stock!=="boolean"
    ||(item.is_on_backorder!==undefined && typeof item.is_on_backorder!=="boolean")
    ||(item.sold_individually!==undefined && typeof item.sold_individually!=="boolean")
    ||item.prices?.currency_code!=="INR"||item.prices.currency_minor_unit!==2
    ||typeof item.prices.price!=="string"||!/^\d{1,12}$/.test(item.prices.price)) throw Error("Product mismatch");
  if(p.option) {
    if(item.type!=="variation"||item.parent!==m.parentId) throw Error("Variation parent mismatch");
  }else if(item.type!=="simple"||item.parent!==0||item.slug!==expectedSlug)throw Error("Product mismatch");
  const price={paise:Number(item.prices.price)};
  const regular=item.prices.regular_price;
  const regularPrice=item.on_sale===true && item.prices.sale_price===item.prices.price &&
    typeof regular==="string" && /^\d{1,12}$/.test(regular) && Number(regular)>price.paise
    ? {paise:Number(regular)} : undefined;
  // Restrict the pilot to ordinary integer quantities. WooCommerce still validates limits at its checkout.
  const min=item.add_to_cart?.minimum ?? 1, multiple=item.add_to_cart?.multiple_of ?? 1;
  const stock=item.low_stock_remaining, reportedMax=item.add_to_cart?.maximum;
  if(stock!==null&&stock!==undefined&&(!Number.isSafeInteger(stock)||stock<0))throw Error("Invalid stock");
  if(reportedMax!==undefined&&(!Number.isSafeInteger(reportedMax)||reportedMax < -1))throw Error("Invalid quantity limit");
  const max=Math.min(99,item.sold_individually?1:99,stock??99,reportedMax===undefined||reportedMax<0?99:reportedMax);
  return {id:m.id,price,regularPrice,max,available:price.paise>0&&item.is_purchasable&&item.is_in_stock&&item.is_on_backorder!==true&&max>=1&&min===1&&multiple===1};
}
export async function readOffer(shop:WooSettings,p:Pick):Promise<Offer|undefined>{
  if(!validPick(p,shop.products))throw Error("Invalid selection");
  const m=shop.mapping[keyFor(p)];if(!m)return undefined;
  if(p.option){
    const parent=await get<ProductResponse>(shop,"products/"+m.parentId);
    if(parent.is_purchasable!==true||parent.is_in_stock!==true||parent.is_on_backorder===true||parent.id!==m.parentId||parent.slug!==(shop.products?.[p.slug]?.wooSlug??p.slug)||parent.type!=="variable"||parent.is_password_protected!==false)throw Error("Parent mismatch");
    const chosen=(shop.products?.[p.slug]??getProductBySlug(p.slug))?.variants?.find(v=>v.id===p.option);
    const match=parent.variations?.find(v=>v.id===m.id);
    if(!chosen||!match||(m.attributes ? variationSignature(match.attributes)!==m.attributes : !match.attributes?.some(a=>typeof a.value==="string"&&a.value.trim().toLowerCase()===chosen.name.trim().toLowerCase())))throw Error("Variation option mismatch");
    const query=new URLSearchParams({type:"variation",parent:String(m.parentId),include:String(m.id)});
    const items=await get<ProductResponse[]>(shop,"products?"+query.toString());
    if(!Array.isArray(items)||items.length!==1)throw Error("Variation unavailable");
    return parseOffer(shop,p,m,items[0]);
  }
  return parseOffer(shop,p,m,await get<ProductResponse>(shop,"products/"+m.id));
}
export async function quoteCart(shop:WooSettings,lines:Line[],checkout=false,coupon=""):Promise<Quote> {
  const fixtureOrigin=process.env.NODE_ENV==="production"
    ? process.env.NEXT_PUBLIC_WOO_CATALOG_ORIGIN : "https://staging.example.test";
  if(shop.origin!=="https://store.lovybee.com"&&shop.origin!=="https://staging.lovybee.com"&&
     (!fixtureOrigin||shop.origin!==fixtureOrigin))
    throw Error("Unexpected store origin");
  if(coupon&&!/^[A-Za-z0-9_-]{1,64}$/.test(coupon))throw Error("Invalid coupon");
  if(!lines.length||lines.length>40||new Set(lines.map(keyFor)).size!==lines.length
    ||lines.some(l=>!validPick(l,shop.products)||!validQuantity(l.quantity)||!shop.mapping[keyFor(l)]))throw Error("Invalid cart");
  const ids=lines.map(l=>shop.mapping[keyFor(l)].id);
  if(!ids.every(validId)||new Set(ids).size!==ids.length)throw Error("Ambiguous cart");
  const resolved:{l:Line;offer:Offer|undefined}[]=[];
  for(let i=0;i<lines.length;i+=4)resolved.push(...await Promise.all(lines.slice(i,i+4).map(async l=>({l,offer:await readOffer(shop,l)}))));
  const offers:Record<string,Offer>=Object.create(null);
  let paise=0;
  for(const {l,offer} of resolved){
    if(!offer?.available||l.quantity>offer.max)throw Error("Unavailable item or quantity");
    paise+=offer.price.paise*l.quantity;
    if(!Number.isSafeInteger(paise))throw Error("Invalid total");
    offers[keyFor(l)]=offer;
  }
  const fingerprint=resolved.map(({l,offer})=>keyFor(l)+":"+offer!.id+":"+l.quantity+":"+offer!.price.paise).sort().join(",");
  const result:Quote={subtotal:{paise},fingerprint,offers};
  if(checkout){
    // Official WooCommerce shareable checkout link; no prices, tokens, private IDs or customer details.
    const url=new URL("/checkout-link/",shop.origin);
    url.searchParams.set("products",resolved.map(({l,offer})=>offer!.id+":"+l.quantity).join(","));
    if(coupon)url.searchParams.set("coupon",coupon);
    result.checkoutUrl=url.href;
  }
  return result;
}
export function accountLink(shop:WooSettings){return new URL("/my-account/",shop.origin).href;}
