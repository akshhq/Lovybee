import type { Product, PrimaryCategorySlug } from "../types/catalog";

export type Shelves = {arrivals:number[]; best:number[]};
export const emptyShelves: Shelves = {arrivals:[],best:[]};

export function selectShelves(products:Product[], shelves:Shelves=emptyShelves) {
  const byId=new Map(products.map(p=>[p.wooId,p]));
  const resolve=(ids:number[])=>ids.flatMap(id=>byId.get(id)??[]);
  const arrivals=resolve(shelves.arrivals);
  const best=resolve(shelves.best);
  return {arrivals,best:best.length>=2 ? best : []};
}

// Resolve the server order *after* scoping. Never top up a sales list with editorial picks.
export function selectHighlights(products:Product[], shelves:Shelves, collection?:PrimaryCategorySlug) {
  const scope=products.filter(p=>p.visible&&(!collection||p.category===collection));
  const {best,arrivals}=selectShelves(scope,shelves);
  if(best.length)return {ranked:true,items:best.slice(0,4)};
  const shownArrivals=arrivals.slice(0,4);
  const available=collection ? scope : scope.filter(p=>!shownArrivals.includes(p));
  const picks=available.filter(p=>p.featured);
  if(collection){
    // Give each populated category a place in the local edit before repeating one.
    const local=available.filter(p=>!p.wooId&&!p.featured);
    for(const product of local){
      if(picks.length>=4)break;
      if(!picks.some(p=>p.subcategory===product.subcategory))picks.push(product);
    }
    for(const product of local){
      if(picks.length>=4)break;
      if(!picks.includes(product))picks.push(product);
    }
  }
  return {ranked:false,items:picks.slice(0,4)};
}

// This optional endpoint contains ordered public IDs only. Never use local dates or order records.
export async function readShelves(origin:string, signal:AbortSignal):Promise<Shelves> {
  const response=await fetch(origin+"/wp-json/lovybee/v1/shelves",{
    credentials:"omit",cache:"no-store",redirect:"error",referrerPolicy:"no-referrer",signal,
  });
  if(!response.ok)throw Error("Shelves unavailable");
  const value=await response.json();
  return parseShelves(value);
}

export function parseShelves(value:unknown):Shelves{
  function ids(list:unknown){
    if(!Array.isArray(list)||list.length>500||new Set(list).size!==list.length||
       !list.every(x=>Number.isSafeInteger(x)&&x>0&&x<=2147483647))return [];
    return list as number[];
  }
  const data=value as Partial<Shelves>|null;
  return {arrivals:ids(data?.arrivals),best:ids(data?.best)};
}
