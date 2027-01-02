"use client";

import { Suspense, useEffect, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { orderedCategories, collectionLabels, resolveCategoryFilter } from "@/config/categories";
import { filterProducts, getActiveSubcategories } from "@/lib/catalog";
import { selectShelves } from "@/lib/shelves";
import type { PrimaryCategorySlug, Product } from "@/types/catalog";
import { CatalogueStatus, useCatalog } from "./LiveCatalog";
import { CurrencySelector } from "./CurrencyDisplay";
import { ProductCard } from "./ProductCard";
import styles from "./Collection.module.css";
import { FilterBar, FilterMenu } from "./FilterBar";
import type { ReactNode } from "react";

type Props = { lockedCategory?: PrimaryCategorySlug; renderGallery?:(products:Product[],params:string,defaultOrder:boolean)=>ReactNode };

function attributes(p:Product){
  const options=p.variants?.map(v=>v.name)??[];
  return {...p.facets,...(options.length ? {Option:options} : {})} as Record<string,string[]>;
}

// Next updates its routing context in a transition. Notify controlled fields
// synchronously too, so fast typing and checkbox clicks retain the new value.
function subscribe(listener:()=>void){
  window.addEventListener("popstate",listener);
  window.addEventListener("catalogue-change",listener);
  return ()=>{
    window.removeEventListener("popstate",listener);
    window.removeEventListener("catalogue-change",listener);
  };
}
const getSearch=()=>window.location.search;

function RouteSync(){
  const route=useSearchParams();
  useEffect(()=>{window.dispatchEvent(new Event("catalogue-change"));},[route]);
  return null;
}

export function CatalogExplorer({lockedCategory,renderGallery}:Props) {
  const search=useSyncExternalStore(subscribe,getSearch,()=>"");
  const params=new URLSearchParams(search);
  const {products,snapshot,shelves,enabled,status}=useCatalog();
  const arrivals=params.get("shelf")==="arrivals";
  const source=arrivals?selectShelves(products,shelves).arrivals:products;
  const category=lockedCategory??resolveCategoryFilter(params.get("category"),params.get("subcategory"));
  const scope=source.filter(p=>category==="all"||p.category===category);
  const types=getActiveSubcategories(category,scope);
  // Keep links to the former Home Décor subset working.
  const requested=params.get("subcategory");
  const slug=requested==="home-decor"&&params.get("group")==="idols"?"idols":requested;
  const selected=types.find(t=>t.slug===slug)?.slug;
  const group=scope.filter(p=>!selected||p.subcategory===selected);
  const query=params.get("q")?.slice(0,120)??"";
  const stock=!!snapshot && params.get("stock")==="yes";
  const showPrices=!!snapshot||(!enabled && scope.some(p=>p.listedPrice!==undefined));
  function limit(key:string){
    const raw=params.get(key)??"";
    return showPrices && /^\d{1,8}$/.test(raw) ? raw : "";
  }
  const min=limit("min"), max=limit("max");
  const best=selectShelves(scope,shelves).best;
  const sort=params.get("sort");
  const order=sort==="name-asc"||sort==="name-desc"||
    (showPrices && (sort==="price-asc"||sort==="price-desc"))||
    (best.length && sort==="best") ? sort : "featured";
  const filters=new Map<string,Set<string>>();
  for(const p of group)for(const [key,values] of Object.entries(attributes(p))){
    if(!filters.has(key))filters.set(key,new Set());
    for(const value of values)filters.get(key)!.add(value);
  }
  const choices=[...filters].filter(([,values])=>values.size>1);
  const primary=choices.find(([name])=>/^colou?r$/i.test(name))??choices.find(([name])=>name==="Design");
  // On the beauty collection the two product-type attributes repeat its two subcategories.
  const extra=choices.filter(entry=>entry!==primary &&
    !(category==="skin-care-beauty" && entry[0]==="Product type"));
  const facet=choices.find(([name,values])=>name===params.get("attribute") && values.has(params.get("value")??""));
  const value=facet ? params.get("value")! : "";
  const matches=filterProducts({query,sort:order==="name-asc"||order==="name-desc"?order:"featured"},group);
  const prices=new Map<Product,number>();
  const results=matches.filter(p=>{
    if(facet && !attributes(p)[facet[0]]?.includes(value))return false;
    const amounts:number[]=[];
    for(const v of p.variants?.length?p.variants:[{id:"",name:""}]){
      if(facet?.[0]==="Option" && v.name!==value)continue;
      const offer=snapshot?.offers[p.slug+"|"+v.id];
      if(stock&&!offer?.available)continue;
      const price=offer?offer.price.paise/100:enabled?undefined:p.listedPrice;
      if(price!==undefined && (!min||price>=Number(min)) && (!max||price<=Number(max)))amounts.push(price);
    }
    if(amounts.length)prices.set(p,Math.min(...amounts));
    return amounts.length>0||(!stock&&!min&&!max);
  });
  if(order==="price-asc"||order==="price-desc"){
    const direction=order==="price-asc"?1:-1;
    results.sort((a,b)=>{
      const left=prices.get(a),right=prices.get(b);
      if(left===undefined||right===undefined)return Number(left===undefined)-Number(right===undefined);
      return direction*(left-right);
    });
  } else if(order==="best"){
    const rank=(p:Product)=>best.includes(p)?best.indexOf(p):best.length;
    results.sort((a,b)=>rank(a)-rank(b));
  } else if(arrivals && order==="featured")results.sort((a,b)=>source.indexOf(a)-source.indexOf(b));

  function change(values:Record<string,string>,replace=false){
    const url=new URL(window.location.href);
    for(const [key,value] of Object.entries(values)){
      if(value)url.searchParams.set(key,value);
      else url.searchParams.delete(key);
    }
    if(replace)window.history.replaceState(null,"",url);
    else window.history.pushState(null,"",url);
    window.dispatchEvent(new Event("catalogue-change"));
  }

  const clearType={subcategory:"",attribute:"",value:"",group:""};
  const clear=()=>change({...clearType,category:"",min:"",max:"",stock:"",q:"",sort:"",shelf:""});
  const ready=!enabled||status==="ready"||products.length>0;
  const typeButton=(label:string,count:number,active:boolean,select:()=>void)=>
    <button key={label} type="button" aria-pressed={active} aria-controls="collection-results" onClick={select}>
      {label}<span aria-hidden="true">{count}</span>
    </button>;
  const activeCategory=!lockedCategory && category!=="all";
  const active=!!(query||selected||facet||stock||min||max||order!=="featured"||arrivals||activeCategory);
  const section=lockedCategory??category;
  const searchString=params.toString();
  return <div className={styles.catalogue} data-theme={section==="skin-care-beauty"?"beauty":"3d"}
    data-shop={section==="skin-care-beauty"?"beauty":section} data-gallery={!!renderGallery}>
    {!renderGallery && <FilterBar query={query} order={order} count={ready?results.length:undefined} arrivals={arrivals}
      showPrices={showPrices} best={!!best.length}
      onSearch={q=>change({q},true)} onSort={sort=>change({sort})}>
      {!lockedCategory && <FilterMenu label="Collection" active={activeCategory}>
        {typeButton("All Products",source.length,category==="all",()=>change({...clearType,category:""}))}
        {orderedCategories.map(c=>{
          const count=source.filter(p=>p.category===c.slug).length;
          return count?typeButton(c.name,count,category===c.slug,()=>change({...clearType,category:c.slug})):null;
        })}
      </FilterMenu>}
      <FilterMenu label="Category" active={!!selected}>
        {typeButton("All",scope.length,!selected,()=>change(clearType))}
        {types.map(t=>typeButton(collectionLabels[t.slug],scope.filter(p=>p.subcategory===t.slug).length,
          t.slug===selected,()=>change({...clearType,subcategory:t.slug})))}
      </FilterMenu>
      {snapshot && <FilterMenu label="Availability" active={stock}>
        <label><input type="checkbox" checked={stock} onChange={e=>change({stock:e.target.checked?"yes":""})}/> In stock</label>
      </FilterMenu>}
      {showPrices && <FilterMenu label="Price" active={!!(min||max)}>
        {!enabled && <p>Filter by listed prices. Items priced on enquiry are excluded from a range.</p>}
        <label>Minimum ₹<input type="number" min={0} max={99999999} inputMode="numeric" value={min}
          onChange={e=>change({min:e.target.value},true)}/></label>
        <label>Maximum ₹<input type="number" min={0} max={99999999} inputMode="numeric" value={max}
          onChange={e=>change({max:e.target.value},true)}/></label>
        <button type="button" onClick={()=>change({min:"",max:""})}>Clear price</button>
        <button type="button">Done</button>
      </FilterMenu>}
      {primary && <FilterMenu label={primary[0]} active={facet===primary}>
        <button type="button" aria-pressed={facet!==primary} onClick={()=>change({attribute:"",value:""})}>Any</button>
        {[...primary[1]].map(v=><button key={v} type="button" aria-pressed={facet===primary&&v===value}
          onClick={()=>change({attribute:primary[0],value:v})}>{v}</button>)}
      </FilterMenu>}
      {!!extra.length && <FilterMenu label="More" active={!!facet&&facet!==primary}>
        <button type="button" aria-pressed={!facet||facet===primary} onClick={()=>change({attribute:"",value:""})}>Any</button>
        {extra.map(([key,values])=><fieldset key={key}>
          <legend>{key}</legend>
          {[...values].map(v=><button key={v} type="button" aria-pressed={facet?.[0]===key&&v===value}
            onClick={()=>change({attribute:key,value:v})}>{v}</button>)}
        </fieldset>)}
      </FilterMenu>}
    </FilterBar>}
    {showPrices && !renderGallery && <CurrencySelector/>}
    {active && <div className={styles.resultsLine}>
      {arrivals&&<span>Fresh Arrivals</span>}
      {activeCategory&&<span>{orderedCategories.find(c=>c.slug===category)?.name}</span>}
      {selected&&<span>{collectionLabels[selected]}</span>}
      {facet&&<span>{facet[0]} · {value}</span>}
      {stock&&<span>In stock</span>}
      {(min||max)&&<span>{min?"₹"+min:"₹0"}{max?" – ₹"+max:"+"}</span>}
      <button type="button" onClick={clear}>Reset filters</button>
    </div>}
    <div id="collection-results" className="min-w-0">
      <Suspense fallback={null}><RouteSync/></Suspense>
      <CatalogueStatus/>
      {ready && (!results.length?<p className="py-8">{!source.length?(arrivals?"No recent arrivals are confirmed. Reset filters to see all products.":"No products are available here yet."):"No matching products. Try a different search or filter."}</p>:
        renderGallery ? renderGallery(results,searchString,order==="featured"&&!arrivals):
        <div className={styles.grid}>{results.map(product=><ProductCard key={product.id} product={product}/>)}</div>)}
    </div>
  </div>;
}
