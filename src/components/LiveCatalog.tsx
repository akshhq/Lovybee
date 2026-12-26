"use client";
import {createContext,useContext,useEffect,useCallback,useRef,useState,type ReactNode} from "react";
import {usePathname} from "next/navigation";
import {getVisibleProducts} from "../lib/catalog";
import {live,loadCatalogue,type CatalogSnapshot} from "../lib/live-catalog";
import type {Product} from "../types/catalog";
const localProducts=getVisibleProducts();
type State={enabled:boolean;status:"local"|"loading"|"ready"|"error";products:Product[];snapshot?:CatalogSnapshot;retry:()=>void};
const Catalog=createContext<State>({enabled:false,status:"local",products:localProducts,retry:()=>{}});
export function LiveCatalogProvider({children}:{children:ReactNode}){
  const [data,setData]=useState<{status:State["status"];snapshot?:CatalogSnapshot}>(()=>({status:live?"loading":"local"}));
  const active=useRef<AbortController|null>(null),last=useRef(0),path=usePathname();
  const refresh=useCallback(async(force=false)=>{
    if(!live||active.current||document.hidden||!navigator.onLine)return;
    if(!force&&Date.now()-last.current<2000)return;
    const ctrl=new AbortController();active.current=ctrl;last.current=Date.now();
    const timer=setTimeout(()=>ctrl.abort(),12000);
    try{const snapshot=await loadCatalogue(live,ctrl.signal);if(active.current===ctrl)setData({status:"ready",snapshot});}
    catch{if(active.current===ctrl)setData({status:"error"});}
    finally{clearTimeout(timer);if(active.current===ctrl)active.current=null;}
  },[]);
  useEffect(()=>{
    if(!live)return;
    const tick=()=>{if(!document.hidden)void refresh();};
    const offline=()=>{active.current?.abort();active.current=null;setData({status:"error"});};
    const poll=setInterval(tick,20000);
    const expire=setInterval(()=>setData(old=>old.snapshot&&Date.now()-old.snapshot.fetchedAt>35000?{status:"error"}:old),5000);
    window.addEventListener("focus",tick);window.addEventListener("online",tick);window.addEventListener("offline",offline);window.addEventListener("pageshow",tick);document.addEventListener("visibilitychange",tick);
    return()=>{active.current?.abort();active.current=null;clearInterval(poll);clearInterval(expire);window.removeEventListener("focus",tick);window.removeEventListener("online",tick);window.removeEventListener("offline",offline);window.removeEventListener("pageshow",tick);document.removeEventListener("visibilitychange",tick);};
  },[refresh]);
  useEffect(()=>{const id=requestAnimationFrame(()=>void refresh());return ()=>cancelAnimationFrame(id);},[path,refresh]);
  const state:State={enabled:!!live,status:data.status,products:live?data.snapshot?.products??[]:localProducts,snapshot:data.snapshot,retry:()=>void refresh(true)};
  return <Catalog.Provider value={state}>{children}</Catalog.Provider>;
}
export const useCatalog=()=>useContext(Catalog);
export function CatalogueStatus(){
  const {enabled,status,retry}=useCatalog();if(!enabled||status==="ready")return null;
  return <div role="status" className="mx-auto my-4 max-w-5xl rounded-2xl bg-paper-deep p-5 text-center text-ink-soft">{status==="loading"?"Loading the latest products.":"The catalogue is temporarily unavailable. Please try again."}{status==="error"&&<button className="btn ml-3" type="button" onClick={retry}>Retry</button>}</div>;
}
