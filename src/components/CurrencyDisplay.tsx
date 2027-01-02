"use client";
import {createContext,useContext,useState,useRef,type ReactNode} from "react";
import {currencies,isCurrency,parseRates,formatEstimate,ratesUrl,type Currency,type Rates} from "@/lib/exchange-rates";

type CurrencyState = { currency:Currency; rates:Rates; loading:boolean; select:(value:Currency)=>void };
const CurrencyContext=createContext<CurrencyState>({currency:"INR",rates:{},loading:false,select:()=>{}});
export function CurrencyProvider({children}:{children:ReactNode}){
  const [currency,setCurrency]=useState<Currency>("INR"),[rates,setRates]=useState<Rates>({}),[loading,setLoading]=useState(false);
  const cache=useRef<{rates:Rates;at:number}|null>(null);
  const pending=useRef(false);
  function select(value:Currency){
    setCurrency(value);
    if(value==="INR")return;
    if(cache.current && Date.now()-cache.current.at < 60*60*1000 && cache.current.rates[value]) {
      setRates(cache.current.rates); return;
    }
    if(pending.current)return;
    pending.current=true;setLoading(true);setRates({});
    void fetch(ratesUrl,{credentials:"omit",referrerPolicy:"no-referrer",redirect:"error",signal:AbortSignal.timeout(6000)})
      .then(async response=>{
        if(!response.ok || Number(response.headers.get("content-length"))>32768)throw Error("Rates unavailable");
        const body=await response.text();
        if(body.length>32768)throw Error("Rates unavailable");
        const parsed=parseRates(JSON.parse(body));
        cache.current={rates:parsed,at:Date.now()};setRates(parsed);
      }).catch(()=>{cache.current=null;setRates({});})
      .finally(()=>{pending.current=false;setLoading(false);});
  }
  return <CurrencyContext.Provider value={{currency,rates,loading,select}}>{children}</CurrencyContext.Provider>;
}
export function CurrencySelector(){
  const {currency,rates,loading,select}=useContext(CurrencyContext);
  const rate=rates[currency];
  return <div className="my-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
    <label className="inline-flex items-center gap-2">Display currency
      <select aria-label="Display currency" className="rounded border border-line bg-paper px-2 py-2 text-ink" value={currency} onChange={e=>{if(isCurrency(e.target.value))select(e.target.value);}}>
        {currencies.map(code=><option key={code} value={code}>{code}</option>)}
      </select>
    </label>
    <span role="status" className="text-ink/80">
      {currency==="INR"?"Prices and checkout in INR.":loading?"Checking reference rates…":rate?
        <>Approximate only · <a className="underline" href="https://frankfurter.dev/" target="_blank" rel="noopener noreferrer">Frankfurter</a> ({rate.date}) · Checkout in INR.</>:
        <>Rate unavailable; INR price retained. <button type="button" className="underline" onClick={()=>select(currency)}>Retry</button></>}
    </span>
  </div>;
}
export function CurrencyEstimate({paise}:{paise:number}){
  const {currency,rates}=useContext(CurrencyContext);
  const rate=rates[currency], estimate=formatEstimate(paise,currency,rate);
  return estimate?<small title={"Display estimate from Frankfurter, "+rate!.date} style={{display:"block",width:"100%",fontSize:"0.75rem",fontWeight:500}}>≈ {estimate}</small>:null;
}
