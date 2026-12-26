"use client";

import { useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { orderedCategories, collectionLabels, resolveCategoryFilter } from "@/config/categories";
import { filterProducts, getActiveSubcategories } from "@/lib/catalog";
import { selectShelves } from "@/lib/shelves";
import type { PrimaryCategorySlug, Product } from "@/types/catalog";
import { CatalogueStatus, useCatalog } from "./LiveCatalog";
import { ProductCard } from "./ProductCard";
import styles from "./Collection.module.css";
import { isDashboardIdol } from "@/lib/catalog";

type Props = { lockedCategory?: PrimaryCategorySlug };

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

export function CatalogExplorer({lockedCategory}:Props) {
  const route=useSearchParams();
  const search=useSyncExternalStore(subscribe,getSearch,()=>route.toString());
  const params=new URLSearchParams(search);
  const {products,snapshot,shelves,enabled,status}=useCatalog();
  const arrivals=params.get("shelf")==="arrivals";
  const source=arrivals?selectShelves(products,shelves).arrivals:products;
  const category=lockedCategory??resolveCategoryFilter(params.get("category"),params.get("subcategory"));
  const scope=source.filter(p=>category==="all"||p.category===category);
  const types=getActiveSubcategories(category,scope);
  const selected=types.find(t=>t.slug===params.get("subcategory"))?.slug;
  const idols=params.get("group")==="idols" && selected==="home-decor";
  const group=scope.filter(p=>idols?isDashboardIdol(p):!selected||p.subcategory===selected);
  const query=params.get("q")?.slice(0,120)??"";
  const sort=params.get("sort");
  const order=sort==="name-asc"||sort==="name-desc"?sort:"featured";
  const stock=!!snapshot && params.get("stock")==="yes";
  const max=snapshot ? params.get("max")?.slice(0,8)??"" : "";
  const filters=new Map<string,Set<string>>();
  for(const p of group)for(const [key,values] of Object.entries(attributes(p))){
    if(!filters.has(key))filters.set(key,new Set());
    for(const value of values)filters.get(key)!.add(value);
  }
  const choices=[...filters].filter(([,values])=>values.size>1);
  const facet=choices.find(([name])=>name===params.get("attribute"));
  const value=params.get("value")??"";
  const results=filterProducts({query,sort:order},group).filter(p=>{
    if(facet && value && !attributes(p)[facet[0]]?.includes(value))return false;
    if(!stock&&!max)return true;
    return (p.variants?.length?p.variants:[{id:"",name:""}]).some(v=>{
      if(facet?.[0]==="Option" && value && v.name!==value)return false;
      const offer=snapshot?.offers[p.slug+"|"+v.id];
      return offer && (!stock||offer.available) && (!max||offer.price.paise<=Number(max)*100);
    });
  });
  if(arrivals && order==="featured")results.sort((a,b)=>source.indexOf(a)-source.indexOf(b));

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
  const clear=()=>change({...clearType,category:"",max:"",stock:"",q:"",sort:"",shelf:""});
  const ready=!enabled||status==="ready";
  const typeButton=(label:string,count:number,active:boolean,select:()=>void)=>
    <button key={label} type="button" aria-pressed={active} aria-controls="collection-results" onClick={select}>
      {label}<span aria-hidden="true">{count}</span>
    </button>;

  return <div className={styles.catalogue} data-theme={lockedCategory?"":category==="skin-care-beauty"?"beauty":"3d"}>
    <aside className={styles.filters} aria-label="Filter products">
      {!lockedCategory && <div role="group" aria-label="Collection">
        {typeButton("All Pieces",source.length,category==="all",()=>change({...clearType,category:""}))}
        {orderedCategories.map(c=>{
          const count=source.filter(p=>p.category===c.slug).length;
          return count?typeButton(c.name,count,category===c.slug,()=>change({...clearType,category:c.slug})):null;
        })}
      </div>}
      <div role="group" aria-label="Product type">
        {typeButton("All",scope.length,!selected,()=>change(clearType))}
        {types.map(t=>typeButton(collectionLabels[t.slug],scope.filter(p=>p.subcategory===t.slug).length,
          !idols && t.slug===selected,()=>change({...clearType,subcategory:t.slug})))}
        {scope.some(isDashboardIdol)&&typeButton("Idols",scope.filter(isDashboardIdol).length,idols,
          ()=>change({...clearType,subcategory:"home-decor",group:"idols"}))}
      </div>
    </aside>
    <div id="collection-results" className="min-w-0">
      <div className={styles.tools}>
        <label>Search<input className="field mt-1" id="catalog-search" type="search" value={query}
          placeholder="Name, type or SKU" maxLength={120} onChange={e=>change({q:e.target.value},true)} /></label>
        <label>Sort<select id="catalog-sort" className="field mt-1" value={order} onChange={e=>change({sort:e.target.value})}>
          <option value="featured">{arrivals?"Newest":"Featured"}</option>
          <option value="name-asc">Name A–Z</option>
          <option value="name-desc">Name Z–A</option>
        </select></label>
        {!!choices.length && <label>Filter by<select className="field mt-1" value={facet?.[0]??""} onChange={e=>change({attribute:e.target.value,value:""})}>
          <option value="">All attributes</option>
          {choices.map(([name])=><option key={name}>{name}</option>)}
        </select></label>}
        {facet&&<label>{facet[0]}<select className="field mt-1" value={value} onChange={e=>change({value:e.target.value})}>
          <option value="">Any</option>
          {[...facet[1]].map(v=><option key={v}>{v}</option>)}
        </select></label>}
        {snapshot&&<><label>Maximum ₹<input type="number" className="field mt-1" min={0} max={99999999}
          value={max} onChange={e=>change({max:e.target.value},true)}/></label>
          <label className="self-center"><input type="checkbox" checked={stock} onChange={e=>change({stock:e.target.checked?"yes":""})}/> In stock</label></>}
      </div>
      <CatalogueStatus/>
      {ready && <>
        <div className={styles.resultsLine}>
          <p role="status">{arrivals?"Fresh Arrivals · ":""}{results.length} {results.length===1?"product":"products"}</p>
          {(query||selected||facet||stock||max||order!=="featured"||arrivals||(!lockedCategory&&category!=="all")) &&
            <button type="button" onClick={clear}>Reset filters</button>}
        </div>
        {!results.length?<p className="py-8">{!source.length?"No products are available here yet.":"No matching products. Try a different search or filter."}</p>:
          <div className={styles.grid}>{results.map(product=><ProductCard key={product.id} product={product}/>)}</div>}
      </>}
    </div>
  </div>;
}
