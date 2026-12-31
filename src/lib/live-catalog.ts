import { categoryConfigs } from "../config/categories";
import type { Product, ProductImage, PrimaryCategorySlug, SubcategorySlug } from "../types/catalog";
import { readStoreJson, parseOffer, variationSignature, type Mapping, type Offer, type ProductResponse, type WooSettings } from "./woocommerce";

export type LiveConfig={origin:string;checkout:boolean};
export function liveConfig(mode?:string,origin?:string,approved=false):LiveConfig|null {
  if(mode==="production-handoff"&&approved&&origin==="https://store.lovybee.com")return {origin,checkout:true};
  if(mode==="production-read"&&origin==="https://store.lovybee.com")return {origin,checkout:false};
  if(!origin||!["staging-read","staging-checkout"].includes(mode??""))return null;
  try { const u=new URL(origin);
    if(u.origin!==origin||u.protocol!=="https:"||u.username||u.password||u.port||!/^(staging|test)\.[a-z0-9.-]+\.[a-z]{2,}$/.test(u.hostname))return null;
    return {origin,checkout:mode==="staging-checkout"};
  }catch{return null;}
}
export const live=liveConfig(process.env.NEXT_PUBLIC_WOO_CATALOG_MODE,process.env.NEXT_PUBLIC_WOO_CATALOG_ORIGIN,process.env.LOVYBEE_HANDOFF==="1");
export type CatalogSnapshot={products:Product[];shop:WooSettings;offers:Record<string,Offer>;fetchedAt:number};
type Term={slug:string;name:string};
type Raw=ProductResponse & {
  average_rating?:string; review_count?:number;
  name:string;summary?:string;short_description?:string;description?:string;
  images?:{src:string;alt?:string;name?:string}[];categories?:Term[];tags?:Term[];
  date_created?:string;attributes?:{name:string;terms?:Term[]}[];
};
const validId=(v:unknown):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>0&&v<=2147483647;
const validSku=(v:unknown):v is string=>typeof v==="string"&&/^[a-zA-Z0-9._-]{1,80}$/.test(v);
const validSlug=(v:unknown):v is string=>typeof v==="string"&&/^[a-z0-9][a-z0-9-]{0,159}$/.test(v);
export function plain(value:unknown,limit=1500):string{
  if(typeof value!=="string")return "";
  return value.slice(0,20000).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi," ").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi," ").replace(/<[^>]*>/g," ")
    .replace(/&(?:nbsp|amp|lt|gt|quot|apos|#39|#8217|#8211|rsquo|ndash|mdash);/g,e=>({"&nbsp;":" ","&amp;":"&","&lt;":"<","&gt;":">","&quot;":'"',"&apos;":"'","&#39;":"'","&#8217;":"’","&#8211;":"–","&rsquo;":"’","&ndash;":"–","&mdash;":"—"}[e]??" "))
    .replace(/\s+/g," ").trim().slice(0,limit);
}
function imageList(raw:Raw,origin:string):ProductImage[]{
  if(!Array.isArray(raw.images))return [];
  return raw.images.slice(0,40).flatMap(i=>{
    try { const u=new URL(i.src);if(u.origin!==origin||u.protocol!=="https:"||u.username||u.password||u.search||u.hash||!u.pathname.startsWith("/wp-content/uploads/")||!/\.(?:webp|jpe?g|png|avif)$/i.test(u.pathname))return [];
      return [{src:u.href,alt:plain(i.alt||raw.name,160),label:plain(i.name,100)}];
    }catch{return [];}
  });
}
function taxonomy(raw:Raw):{category:PrimaryCategorySlug;subcategory:SubcategorySlug}|null{
  const slugs=new Set(Array.isArray(raw.categories)?raw.categories.map(t=>t.slug):[]);
  const parents=(Object.keys(categoryConfigs) as PrimaryCategorySlug[]).filter(c=>slugs.has(c));
  if(parents.length!==1)return null;
  const category=parents[0];
  const subs=Object.values(categoryConfigs).flatMap(c=>c.subcategories).filter(s=>slugs.has(s.slug));
  if(subs.length!==1||subs[0].category!==category)return null;
  return {category,subcategory:subs[0].slug};
}
export function normalizeCatalogue(config:LiveConfig,parents:Raw[],variations:Raw[],featuredIds:Set<number>):CatalogSnapshot {
  const allIds=new Set<number>();
  for(const record of [...parents,...variations]){
    if(!validId(record?.id)||allIds.has(record.id))throw Error("Duplicate or invalid product");
    allIds.add(record.id);
  }
  const products:Product[]=[],lookup:Record<string,Product>=Object.create(null),mapping:Record<string,Mapping>=Object.create(null),offers:Record<string,Offer>=Object.create(null);
  const shop:WooSettings={origin:config.origin,mapping,products:lookup};
  const skuCounts=new Map<string,number>();
  for(const r of [...parents,...variations])if(validSku(r?.sku))skuCounts.set(r.sku.toLowerCase(),(skuCounts.get(r.sku.toLowerCase())??0)+1);
  for(const r of parents){
    if(r.is_password_protected!==false||!validSlug(r.slug)||!["simple","variable"].includes(r.type)||r.parent!==0)continue;
    const group=taxonomy(r),name=plain(r.name,160),images=imageList(r,config.origin);
    if(!group||!name||!images.length)continue;
    const slug="woo-"+r.id;
    const variants:NonNullable<Product["variants"]>=[];
    const average=typeof r.average_rating==="string" && /^\d(\.\d{1,2})?$/.test(r.average_rating) ? Number(r.average_rating) : 0;
    const parent:Product={...group,id:slug,slug,wooId:r.id,wooSlug:r.slug,sku:validSku(r.sku)?r.sku:undefined,name,
      rating:average>=1 && average<=5 && validId(r.review_count) ? {average,count:r.review_count} : undefined,
      shortDescription:plain(r.short_description||r.summary,500),detailedDescription:plain(r.description||r.short_description,5000),
      featuredImage:images[0],images,keyFeatures:[],featured:featuredIds.has(r.id),visible:true,
      dateAdded:typeof r.date_created==="string" && /^\d{4}-\d{2}-\d{2}T/.test(r.date_created)?r.date_created:"",lastUpdated:"",keywords:[...(Array.isArray(r.tags)?r.tags.flatMap(t=>[plain(t.name,100),plain(t.slug,100)]).filter(Boolean):[]),
        ...(Array.isArray(r.attributes)?r.attributes.flatMap(a=>[plain(a.name,80),...(Array.isArray(a.terms)?a.terms.map(t=>plain(t.name,100)):[])]):[])],optionLabel:"Option"};
    parent.facets=Object.fromEntries((Array.isArray(r.attributes)?r.attributes:[]).slice(0,10).flatMap(a=>{const name=plain(a.name,80);const values=Array.isArray(a.terms)?a.terms.slice(0,50).map(t=>plain(t.name,100)).filter(Boolean):[];return name&&values.length?[[name,values]]:[];}));
    lookup[slug]=parent;
    function insert(raw:Raw,option:string,attributeKey?:string){
      if(!validSku(raw.sku)||skuCounts.get(raw.sku.toLowerCase())!==1)return;
      const m:Mapping={id:raw.id,parentId:r.id,sku:raw.sku,...(attributeKey?{attributes:attributeKey}:{})};
      try{const offer=parseOffer(shop,{slug,option},m,raw);mapping[slug+"|"+option]=m;offers[slug+"|"+option]=offer;}catch{/* bad currency/identity fails closed */}
    }
    if(r.type==="simple")insert(r,"");
    else{
      const announced=Array.isArray(r.variations)?r.variations:[];
      const seen=new Set<number>();for(const v of announced.slice(0,100)){
        if(!validId(v.id)||seen.has(v.id))continue;seen.add(v.id);
        const signature=variationSignature(v.attributes);if(!signature)continue;
        const matches=variations.filter(a=>a.id===v.id&&a.parent===r.id&&a.type==="variation"&&a.is_password_protected===false);
        if(matches.length!==1)continue;
        const child=matches[0],option=String(v.id),label=v.attributes.map(a=>plain(a.value,80)).join(" / ");
        if(!label)continue;
        const variantPhotos=imageList(child,config.origin);
        let imageIndex:number|undefined;
        if(variantPhotos.length){imageIndex=images.findIndex(i=>i.src===variantPhotos[0].src);if(imageIndex===-1){imageIndex=images.length;images.push(variantPhotos[0]);}}
        variants.push({id:option,name:label,imageIndex,
          sku:validSku(child.sku)?child.sku:undefined,
          attributes:v.attributes.map(a=>({name:plain(a.name,80),value:plain(a.value,80)}))});
        parent.keywords?.push(label,...(validSku(child.sku)?[child.sku]:[]));
        insert(child,option,signature);
        const offer=offers[slug+"|"+option];
        if(offer&&(r.is_purchasable!==true||r.is_in_stock!==true||r.is_on_backorder===true))offer.available=false;
      }
      if(!variants.length){delete lookup[slug];continue;}
      parent.variants=variants;
    }
    products.push(parent);
  }
  return {products,shop,offers,fetchedAt:Date.now()};
}
async function list(config:LiveConfig,params:Record<string,string>,signal:AbortSignal,fetcher:typeof fetch):Promise<Raw[]>{
  const out:Raw[]=[]; const seen=new Set<number>();
  const limit=50;
  for(let page=1;page<=10;page++){
    const qs=new URLSearchParams({...params,per_page:String(limit),page:String(page)});
    const response=await fetcher(config.origin+"/wp-json/wc/store/v1/products?"+qs,{method:"GET",headers:{Accept:"application/json"},credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",cache:"no-store",signal});
    const body=await readStoreJson(response,4*1024*1024);
    if(!Array.isArray(body)||body.length>limit)throw Error("Invalid catalogue response");
    for(const item of body){if(!item||!validId(item.id)||seen.has(item.id))throw Error("Invalid catalogue page");seen.add(item.id);out.push(item as Raw);}
    if(body.length<limit)return out;
    const totalPages=response.headers.get("X-WP-TotalPages");
    if(totalPages&&/^\d+$/.test(totalPages)&&page>=Number(totalPages))return out;
  }
  throw Error("Catalogue size limit reached");
}
export async function loadCatalogue(config:LiveConfig,signal:AbortSignal,fetcher:typeof fetch=fetch):Promise<CatalogSnapshot>{
  const [parents,featured]=await Promise.all([list(config,{catalog_visibility:"visible",orderby:"date",order:"desc"},signal,fetcher),list(config,{catalog_visibility:"visible",featured:"true"},signal,fetcher)]);
  const ids=parents.filter(p=>p.type==="variable"&&validId(p.id)&&p.is_password_protected===false).map(p=>p.id);
  const variations:Raw[]=[];
  for(let i=0;i<ids.length;i+=25)variations.push(...await list(config,{type:"variation",parent:ids.slice(i,i+25).join(",")},signal,fetcher));
  const result=normalizeCatalogue(config,parents,variations,new Set(featured.map(p=>p.id)));
  if(!result.products.length)throw Error("No valid products in response");
  return result;
}

// A missing public parent differs from a failed read or a temporary stock change.
export async function currentDetail(config: LiveConfig, approved: Product, signal: AbortSignal, fetcher: typeof fetch = fetch) {
  if (!approved.wooId) throw Error("Missing Woo identity");
  const id = String(approved.wooId);
  const parents = await list(config, {catalog_visibility:"visible", include:id}, signal, fetcher);
  if (!parents.length) return null;
  if (parents.length !== 1 || parents[0].id !== approved.wooId) throw Error("Wrong parent");
  const variations = parents[0].type === "variable"
    ? await list(config, {type:"variation", parent:id}, signal, fetcher) : [];
  const data = normalizeCatalogue(config, parents, variations, new Set());
  const item = data.products[0];
  if (!item || item.sku !== approved.sku || item.wooSlug !== approved.wooSlug ||
      item.category !== approved.category || item.subcategory !== approved.subcategory) return null;
  if (item.name !== approved.name || item.shortDescription !== approved.shortDescription ||
      item.detailedDescription !== approved.detailedDescription ||
      JSON.stringify(item.images) !== JSON.stringify(approved.images) ||
      JSON.stringify(item.variants) !== JSON.stringify(approved.variants)) {
    throw Error("Review changed Woo product before advertising offers");
  }
  return data;
}
