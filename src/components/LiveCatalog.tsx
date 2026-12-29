"use client";
import {createContext,useContext,useEffect,useCallback,useRef,useState,type ReactNode} from "react";
import {usePathname} from "next/navigation";
import {getVisibleProducts} from "../lib/catalog";
import {live,loadCatalogue,type CatalogSnapshot} from "../lib/live-catalog";
import type {Product} from "../types/catalog";
import {emptyShelves,readShelves,type Shelves} from "../lib/shelves";
const localProducts=getVisibleProducts();
type State={shelves:Shelves;enabled:boolean;status:"local"|"loading"|"ready"|"error";products:Product[];snapshot?:CatalogSnapshot;retry:()=>void};
const Catalog=createContext<State>({shelves:emptyShelves,enabled:false,status:"local",products:localProducts,retry:()=>{}});
export function LiveCatalogProvider({children}:{children:ReactNode}){
  const [data,setData]=useState<{status:State["status"];snapshot?:CatalogSnapshot}>(()=>({status:live?"loading":"local"}));
  const [shelves,setShelves]=useState(emptyShelves);
  const delay=useRef(0);
  const active=useRef<AbortController|null>(null),last=useRef(0),path=usePathname();
  const refresh=useCallback(async(force=false)=>{
    if(!live||document.hidden)return;
    if(active.current){
      if(!force)return;
      active.current.abort();
    }
    if(!navigator.onLine){setData(old=>({...old,status:"error"}));return;}
    if(!force&&Date.now()-last.current<Math.max(2000,delay.current))return;
    const ctrl=new AbortController();active.current=ctrl;last.current=Date.now();
    const timer=setTimeout(()=>ctrl.abort(),12000);
    try{const snapshot=await loadCatalogue(live,ctrl.signal);if(active.current===ctrl){delay.current=0;setData({status:"ready",snapshot});}}
    catch{if(active.current===ctrl){delay.current=Math.min(120000,delay.current*2||20000);setData(old=>({...old,status:"error"}));}}
    finally{clearTimeout(timer);if(active.current===ctrl)active.current=null;}
  },[]);
  useEffect(()=>{
    if(!live)return;
    const tick=()=>{if(!document.hidden)void refresh();};
    const online=()=>void refresh(true);
    const offline=()=>{last.current=0;active.current?.abort();active.current=null;setData(old=>({...old,status:"error"}));};
    const poll=setInterval(tick,20000);
    const expire=setInterval(()=>setData(old=>old.status==="ready"&&old.snapshot&&Date.now()-old.snapshot.fetchedAt>35000?{...old,status:"error"}:old),5000);
    window.addEventListener("focus",tick);window.addEventListener("online",online);window.addEventListener("offline",offline);window.addEventListener("pageshow",tick);document.addEventListener("visibilitychange",tick);
    return()=>{active.current?.abort();active.current=null;last.current=0;clearInterval(poll);clearInterval(expire);window.removeEventListener("focus",tick);window.removeEventListener("online",online);window.removeEventListener("offline",offline);window.removeEventListener("pageshow",tick);document.removeEventListener("visibilitychange",tick);};
  },[refresh]);
  useEffect(()=>{const id=requestAnimationFrame(()=>void refresh());return ()=>cancelAnimationFrame(id);},[path,refresh]);
  useEffect(()=>{
    const config=live;
    if(!config)return;
    const controller=new AbortController();
    async function refreshShelves(){
      if(!config||document.hidden)return;
      try{
        const result=await readShelves(config.origin, AbortSignal.any([controller.signal,AbortSignal.timeout(6000)]));
        if(!controller.signal.aborted)setShelves(result);
      }catch{if(!controller.signal.aborted)setShelves(emptyShelves);}
    }
    void refreshShelves();
    const timer=setInterval(refreshShelves,900000);
    document.addEventListener("visibilitychange",refreshShelves);
    window.addEventListener("online",refreshShelves);
    return()=>{
      controller.abort(); clearInterval(timer);
      document.removeEventListener("visibilitychange",refreshShelves);
      window.removeEventListener("online",refreshShelves);
    };
  },[]);
  const state:State={shelves,enabled:!!live,status:data.status,products:data.snapshot?.products??localProducts,snapshot:data.status==="ready"?data.snapshot:undefined,retry:()=>void refresh(true)};
  return <Catalog.Provider value={state}>{children}</Catalog.Provider>;
}
export const useCatalog=()=>useContext(Catalog);
export function CatalogueStatus(){
  const {enabled,status,retry}=useCatalog();if(!enabled||status==="ready")return null;
  return <div role="status" className="mx-auto my-4 max-w-5xl rounded-2xl bg-paper-deep p-5 text-center text-ink-soft">{status==="loading"?"Loading the latest products.":"Prices and availability could not be verified. Shopping is paused."}{status==="error"&&<button className="btn ml-3" type="button" onClick={retry}>Retry</button>}</div>;
}
