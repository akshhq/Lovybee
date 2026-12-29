"use client";
import Link from "next/link";
import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from "react";
import {getProductBySlug,productHref} from "@/lib/catalog";
import {live} from "@/lib/live-catalog";
import {useCatalog,CatalogueStatus} from "./LiveCatalog";
import {assetUrl} from "@/lib/assets";
import {isProductPhoto,mainPhoto} from "@/lib/productMedia";
import {store as pilotStore,readOffer,quoteCart,money,validPick,validQuantity,keyFor,accountLink,type Pick,type Line,type Quote,type Offer} from "@/lib/woocommerce";
import {siteConfig} from "@/config/site";
import {CloseIcon} from "./BrandIcons";
import {LocalProfile,LocalCheckout,sampleMoney} from "@/components/LocalDemo";
import styles from "./Shopping.module.css";

type Panel="Wishlist"|"Cart";
const directKey="lovybee.local-buy-intent.v1";
const wishlistKey="lovybee.wishlist.v1"+(live?"."+live.origin:"");
// An enquiry is never restored into a store or a development cart.
const enquiryOnly=!live&&!pilotStore&&process.env.NEXT_PUBLIC_LOVYBEE_LOCAL_SAMPLE!=="1";
const cartKey=enquiryOnly?"lovybee.enquiry.v1":"lovybee.woo.cart.v1."+(live?.origin??pilotStore?.origin??"local-preview");
const isLocal=()=>process.env.NEXT_PUBLIC_LOVYBEE_LOCAL_SAMPLE==="1"&&typeof location!=="undefined"&&["localhost","127.0.0.1","[::1]"].includes(location.hostname);
function readList<T extends Pick>(key:string,valid:(item:T)=>boolean):T[]{
  const data=JSON.parse(localStorage.getItem(key)??"[]");
  if(!Array.isArray(data)||data.length>80)return [];
  return Array.from(new Map(data.filter(item=>item&&valid(item)).map(item=>[keyFor(item),{slug:item.slug,option:item.option,...(key===cartKey?{quantity:item.quantity}:{})}])).values()) as T[];
}
function ListedPrice({slug}:{slug:string}){
  const price=getProductBySlug(slug)?.listedPrice;
  return <p className={styles.unitPrice}>{price === undefined ? "Price on enquiry" : "Listed price · ₹"+price.toLocaleString("en-IN")}</p>;
}
function validSaved(l:Pick){return live?!!l&&typeof l.slug==="string"&&/^woo-\d{1,10}$/.test(l.slug)&&typeof l.option==="string"&&/^(?:\d{1,10})?$/.test(l.option):validPick(l);}
function validLine(l:Line){return validSaved(l)&&validQuantity(l.quantity)&&(!!live||!pilotStore||!!pilotStore.mapping[keyFor(l)]);}
function fresh<T extends Pick>(key:string,valid:(item:T)=>boolean,fallback:T[]){try{return readList(key,valid);}catch{return fallback;}}
function useShoppingState(){
  const catalog=useCatalog();
  const store=live?(live.checkout&&catalog.status==="ready"?catalog.snapshot?.shop??null:null):pilotStore;
  const lookup=(slug:string)=>live?catalog.products.find(p=>p.slug===slug):getProductBySlug(slug);
  const [ready,setReady]=useState(false),[preview,setPreview]=useState(false),[temporary,setTemporary]=useState(false);
  const [saved,setSaved]=useState<Pick[]>([]),[lines,setLines]=useState<Line[]>([]);
  const [panel,setPanel]=useState<Panel>("Cart"),dialog=useRef<HTMLDialogElement>(null);
  const [quote,setQuote]=useState<Quote>(),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
  const [note,setNote]=useState("");
  const lock=useRef(false);
  const revision=useRef(0);
  useEffect(()=>{
    const frame=requestAnimationFrame(()=>{
      const local=isLocal()&&!pilotStore&&!live;
      setPreview(local);
      try{
        setSaved(readList<Pick>(wishlistKey,validSaved));
        if(enquiryOnly||pilotStore||live?.checkout||local)setLines(readList<Line>(cartKey,validLine).slice(0,40));
      }catch{setTemporary(true);}
      setReady(true);
    });
    function sync(event:StorageEvent){
      if(event.storageArea!==localStorage||event.key!==null&&event.key!==cartKey&&event.key!==wishlistKey)return;
      try{
        if(event.key===null||event.key===wishlistKey)setSaved(readList<Pick>(wishlistKey,validSaved));
        if((enquiryOnly||pilotStore||live?.checkout||isLocal())&&(event.key===null||event.key===cartKey)){
          revision.current++;
          setQuote(undefined);
          const updated=readList<Line>(cartKey,validLine).slice(0,40);
          if(!updated.length)setNote("");
          setLines(updated);
        }
      }catch{setTemporary(true);}
    }
    window.addEventListener("storage",sync);
    return()=>{cancelAnimationFrame(frame);window.removeEventListener("storage",sync);};
  },[]);
  function persist(key:string,value:unknown[]){try{localStorage.setItem(key,JSON.stringify(value));}catch{setTemporary(true);}}
  function toggle(item:Pick){
    if(!ready||!validSaved(item))return;
    const current=fresh(wishlistKey,validSaved,saved);
    if(live&&!lookup(item.slug)&&!current.some(s=>keyFor(s)===keyFor(item)))return;
    const next=current.some(s=>keyFor(s)===keyFor(item))?current.filter(s=>keyFor(s)!==keyFor(item)):[...current,item].slice(0,80);
    setSaved(next);persist(wishlistKey,next);
  }
  async function refresh(next:Line[],checkout=false,coupon=""){
    if(lock.current||!store)return;
    if(!navigator.onLine){setQuote(undefined);setMessage("Reconnect to verify your cart.");return;}
    const reviewed=quote;
    const version=revision.current;
    setMessage("");setQuote(undefined);
    if(!next.length)return;
    lock.current=true;setBusy(true);
    try{
      const result=await quoteCart(store,next,checkout,coupon);
      const persisted=fresh(cartKey,validLine,next);
      if(version!==revision.current||JSON.stringify(persisted)!==JSON.stringify(next)){setMessage("Your cart changed. Review the updated selections.");return;}
      if(checkout&&result.checkoutUrl&&navigator.onLine){
        if(reviewed?.fingerprint===result.fingerprint&&!dialog.current?.open&&location.pathname.replace(/\/$/,"").endsWith("/checkout")){
          // No client-side paid state. The hosted checkout calculates authoritative final totals.
          window.location.assign(result.checkoutUrl);return;
        }
        if(live)catalog.retry();
        setMessage("A price or selection changed. Review the current subtotal before continuing.");
      }
      setQuote({...result,checkoutUrl:undefined});
    }catch{if(live)catalog.retry();setMessage("WooCommerce couldn't verify these selections. Review stock and quantities, then retry.");}
    finally{lock.current=false;setBusy(false);}
  }
  function show(tab:Panel){setPanel(tab);if(!dialog.current?.open)dialog.current?.showModal();if(tab==="Cart")void refresh(lines);}
  // A cart update must refresh the new selections, not the previous render's lines.
  async function update(item:Pick,qty:number,relative=false){
    if(!ready||lock.current||!validSaved(item)||(qty!==0&&((!store&&!preview&&!enquiryOnly)||!validQuantity(qty)||(store&&!store.mapping[keyFor(item)]))))return;
    const current=fresh(cartKey,validLine,lines);
    if(relative)qty+=(current.find(l=>keyFor(l)===keyFor(item))?.quantity??0);
    if(qty!==0&&(!validQuantity(qty)||(live&&!catalog.snapshot?.offers[keyFor(item)]?.available)||(live&&qty>(catalog.snapshot?.offers[keyFor(item)]?.max??0)))){setMessage("Quantity unavailable.");return;}
    const next=current.filter(l=>keyFor(l)!==keyFor(item));
    if(qty)next.push({...item,quantity:qty});
    if(next.length>40){setMessage("Your cart holds up to 40 different items.");return;}
    next.sort((a,b)=>keyFor(a).localeCompare(keyFor(b)));
    const openCart=()=>{
      setPanel("Cart");
      if(!dialog.current?.open&&!location.pathname.replace(/\/$/,"").endsWith("/cart"))dialog.current?.showModal();
    };
    setMessage("");
    let verified:Quote|undefined;
    // Removals always work, even if one of the remaining items is unavailable.
    if(store && qty){
      lock.current=true;
      setBusy(true);
      const version=revision.current;
      try{
        verified=await quoteCart(store,next);
        if(version!==revision.current || JSON.stringify(fresh(cartKey,validLine,current))!==JSON.stringify(current)){
          setMessage("Your cart changed in another tab. Please review it.");
          openCart();
          return;
        }
        if(!navigator.onLine || (live && next.some(line=>{
          const id=keyFor(line);
          return catalog.snapshot?.offers[id]?.price.paise!==verified?.offers[id]?.price.paise;
        })))throw Error("Recheck the offer");
      }catch{
        setQuote(undefined);
        setMessage("Price or availability changed. Check the item again before adding it.");
        catalog.retry();
        openCart();
        return;
      }finally{lock.current=false;setBusy(false);}
    }
    revision.current++;
    if(!next.length)setNote("");
    setLines(next);
    persist(cartKey,next);
    setQuote(verified);
    openCart();
    if(store&&!qty)void refresh(next);
  }
  function clear(cart:boolean){
    if(lock.current || !ready)return;
    if(cart){
      revision.current++;
      setQuote(undefined);setMessage("");setNote("");setLines([]);persist(cartKey,[]);
    }else{setSaved([]);persist(wishlistKey,[]);}

  }
  const currentQuote=live&&(!store||quote&&lines.some(l=>{const offer=catalog.snapshot?.offers[keyFor(l)];const previous=quote.offers[keyFor(l)];return !offer?.available||!previous||offer.id!==previous.id||offer.price.paise!==previous.price.paise||l.quantity>offer.max;}))?undefined:quote;
  return {note,setNote,clear,ready,preview,temporary,saved,lines,panel,dialog,quote:currentQuote,busy,message,toggle,show,change:update,refresh,store,lookup,catalog};
}
const Shopping=createContext<ReturnType<typeof useShoppingState>|null>(null);
const useShop=()=>useContext(Shopping)!;
export function ShoppingProvider({children}:{children:ReactNode}){
  const state=useShoppingState();
  return <Shopping.Provider value={state}>{state.ready&&(state.preview||state.store)&&<div className={styles.storeNotice} role="region" aria-label="Store environment">{state.preview?"Development store · prices and account data are illustrative · orders disabled":"Test store · no live payments"}</div>}{children}<ShoppingPanel/></Shopping.Provider>;
}
function ClearButton({cart,busy,onClear}:{cart:boolean;busy:boolean;onClear:()=>void}){
  const [armed,setArmed]=useState(false);
  const start=useRef<number|null>(null);
  const label=cart?"Clear cart":"Clear wishlist";
  useEffect(()=>{
    if(!armed)return;
    const timer=setTimeout(()=>setArmed(false),5000);
    return ()=>clearTimeout(timer);
  },[armed]);
  return <button type="button" disabled={busy} className={styles.clear}
    title="Hold and release, or select twice to confirm"
    onPointerDown={e=>{if(e.isPrimary && e.button===0)start.current=e.timeStamp;}}
    onPointerCancel={()=>start.current=null}
    onPointerLeave={e=>{if(e.pointerType==="mouse" || e.buttons)start.current=null;}}
    onBlur={()=>{start.current=null;setArmed(false);}}
    onKeyDown={e=>{if(e.key==="Escape")setArmed(false);if(e.repeat)e.preventDefault();}}
    onContextMenu={e=>e.preventDefault()}
    onClick={e=>{
      const held=e.detail>0 && start.current!==null && e.timeStamp-start.current>=750;
      start.current=null;
      if(held || armed){setArmed(false);onClear();}
      else setArmed(true);
    }}>
    <span aria-live="polite">{armed?"Confirm "+label.toLowerCase():label}</span>
  </button>;
}

function Icon({heart,filled=false}:{heart:boolean;filled?:boolean}){
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">{heart?<g>
    <path d="M12 21 3 12C-2 5 7 0 12 6c5-6 14-1 9 6Z"/>
    <path className={styles.liquid} data-filled={filled} stroke="none" fill="currentColor" d="M12 21 3 12C-2 5 7 0 12 6c5-6 14-1 9 6Z"/>
  </g>:<path d="M4 7h16l1 14H3L4 7Zm4 2V6a4 4 0 0 1 8 0v3"/>}</svg>;
}
export function ShoppingNav({onOpen}:{onOpen:()=>void}){
  const {show,saved,lines,ready}=useShop();
  return (["Wishlist","Cart"] as const).map(tab=>{
    const count=tab==="Wishlist"?saved.length:lines.reduce((sum,l)=>sum+l.quantity,0);
    const badge=count>99?"99+":String(count);
    return <button key={tab} type="button" aria-label={count?tab+", "+badge+(count===1?" item":" items"):tab} title={tab} disabled={!ready} aria-haspopup="dialog" className={styles.nav} onClick={()=>{onOpen();show(tab);}}><Icon heart={tab==="Wishlist"}/>{count>0&&<small>{badge}</small>}</button>;
  });
}
export function AccountNav(){

  return <Link href="/account/" className={styles.nav} aria-label="My account" title="My account"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg></Link>;
}
export function useEnquiryBag(){
  const {ready,lines,lookup,note}=useShop();
  if(!ready)return null;
  if(!enquiryOnly||!lines.length)return "";
  const items=lines.map(line=>{
    const product=lookup(line.slug);
    const option=product?.variants?.find(v=>v.id===line.option);
    return line.quantity+" × "+[product?.name,option?.name].filter(Boolean).join(" · ");
  });
  return ["Could you confirm the price and availability of these items?",...items,"",note.trim()].join("\n").trim();
}

function useBagTotals(){
  const {lines,lookup,preview,quote}=useShop();
  const count=lines.reduce((n,l)=>n+l.quantity,0);
  function linePrice(line:Line){
    const listed=enquiryOnly?lookup(line.slug)?.listedPrice:undefined;
    const price=listed!==undefined?Math.round(listed*100):quote?.offers[keyFor(line)]?.price.paise;
    return price===undefined?undefined:price*line.quantity;
  }
  const total=lines.reduce<number|undefined>((sum,l)=>{
    const price=linePrice(l);
    return sum===undefined||price===undefined?undefined:sum+price;
  },0);
  const formatLine=(line:Line)=>{
    const price=linePrice(line);
    return preview?sampleMoney(line.quantity):price===undefined?null:money({paise:price});
  };
  const subtotal=preview?sampleMoney(count):quote?money(quote.subtotal):
    enquiryOnly?(total!==undefined?money({paise:total}):"On enquiry"):"—";
  return {count,formatLine,subtotal};
}

function QuoteStatus(){
  const {lines,busy,message,quote,refresh,catalog,store}=useShop();
  return <div aria-live="polite">
    {busy&&<p>Checking with WooCommerce…</p>}
    {message&&<p role="status">{message}</p>}
    {store&&!quote&&!busy&&<button className="btn" onClick={()=>{if(live)catalog.retry();void refresh(lines);}}>Retry cart</button>}
  </div>;
}

function BagSummary({close}:{close?:()=>void}){
  const {preview,store,quote,busy,note,setNote}=useShop();
  const {count,subtotal}=useBagTotals();
  return <aside className={styles.summary} aria-label="Bag summary">
    {enquiryOnly&&<details className={styles.note}>
      <summary>Add a note to your enquiry</summary>
      <textarea aria-label="Enquiry note" placeholder="Any questions about your items?" rows={2} maxLength={300}
        value={note} onChange={e=>setNote(e.target.value)}/>
      <p>Included in your draft for this visit only.</p>
    </details>}
    <div className={styles.summaryTotal}><span>Estimated subtotal ({count})</span><strong>{subtotal}</strong></div>
    <p>{enquiryOnly?"Confirm prices and stock with LovyBêe. Online checkout is unavailable.":preview||store?"Shipping, taxes and discounts are confirmed at checkout.":"Checkout is unavailable."}</p>
    <QuoteStatus/>
    {(preview||enquiryOnly||(store&&quote&&!busy))&&<Link className={styles.nextStep} href="/checkout/" onClick={close}>
      {enquiryOnly?"Review enquiry":"Proceed to checkout"} <span aria-hidden="true">→</span>
    </Link>}
  </aside>;
}

function ShoppingBody({cart,close,full=false}:{cart:boolean;close?:()=>void;full?:boolean}){
  const {clear,saved,lines,busy,message,quote,preview,temporary,toggle,change,store,lookup,catalog}=useShop();
  const items=cart?lines:saved;
  const {formatLine}=useBagTotals();
  const rows=<div className={full&&!cart?styles.wishCards:styles.lines}>
    {!items.length&&<div className={styles.empty}><Icon heart={!cart}/><h2>Your {cart?"cart":"wishlist"} is empty</h2><p>Explore the collections and save something you love.</p><Link href="/shop/" onClick={close} className="btn">Explore products</Link></div>}
    {items.map((item,index)=>{
      const product=lookup(item.slug);
      if(!product)return <article key={keyFor(item)} className={styles.row}><div className={styles.lineInfo}><p>This item is not currently available.</p><button type="button" className={styles.remove} onClick={()=>cart?change(item,0):toggle(item)}>Remove</button></div></article>;
      const variant=product.variants?.find(v=>v.id===item.option);
      const variantImage=variant?.imageIndex!==undefined?product.images[variant.imageIndex]:undefined;
      const image=variantImage&&isProductPhoto(variantImage)?variantImage:mainPhoto(product);
      const href=productHref(product,variant?.id);
      const offer=quote?.offers[keyFor(item)];
      const qty=cart?lines[index].quantity:1;
      const lineTotal=cart?formatLine(lines[index]):null;
      const existing=lines.find(l=>keyFor(l)===keyFor(item))?.quantity??0;
      const currentOffer=catalog.snapshot?.offers[keyFor(item)];
      const allowed=enquiryOnly||preview|| (!!store?.mapping[keyFor(item)] && (!live || currentOffer?.available));
      return <article key={keyFor(item)} className={styles.row}>
        <Link className={styles.rowImage} href={href} onClick={close}>{image?<img alt={product.name} src={assetUrl(image.src)}/>:<span>Image coming soon</span>}</Link>
        <div className={styles.lineInfo}>
          <Link href={href} onClick={close}>{product.name}</Link>{variant&&<p>{variant.name}</p>}
          {preview?<p className={styles.linePrice}>{sampleMoney()} {cart&&<small>/ item</small>}</p>:cart&&offer?<p className={styles.linePrice}>{money(offer.price)} each</p>:currentOffer?<p>{money(currentOffer.price)} · {currentOffer.available?"Available":"Unavailable"}</p>:!live&&!store?<ListedPrice slug={item.slug}/>:null}
          <div className={styles.actions}>
            {cart?<Quantity value={qty} max={currentOffer?.max??offer?.max??99} disabled={busy||(!store&&!preview&&!enquiryOnly)} set={n=>change(item,n)}/>:allowed&&<button className="btn" disabled={busy||existing>=(currentOffer?.max??99)} onClick={()=>change(item,1,true)}>{enquiryOnly?"Add to enquiry bag":"Add to cart"}</button>}
            <button disabled={cart&&busy} className={styles.remove} onClick={()=>cart?change(item,0):toggle(item)}>Remove</button>
          </div>
          {cart&&<button className={styles.remove} onClick={()=>toggle(item)}>{saved.some(s=>keyFor(s)===keyFor(item))?"Remove from wishlist":"Save to wishlist"}</button>}
        </div>
        {lineTotal&&<strong className={styles.lineTotal}>{lineTotal}</strong>}
      </article>;
    })}
  </div>;
  const summary=cart&&!!lines.length?<BagSummary close={close}/>:null;
  return <>
    {live && catalog.status!=="ready" && <CatalogueStatus/>}
    {cart && !lines.length && message && <p role="status">{message}</p>}
    <div className={styles.bagTools}>
    {!full&&<Link href={cart?"/cart/":"/wishlist/"} onClick={close}>View full {cart?"cart":"wishlist"}</Link>}
    {items.length>0 && <ClearButton key={cart?"cart":"wishlist"} cart={cart} busy={busy} onClear={()=>clear(cart)}/>}
    </div>
    {(temporary||full)&&<p className="text-sm text-ink-soft">{temporary?"Browser storage unavailable. Changes last only until you reload.":cart?preview?"Review your shopping bag and update quantities before checkout.":store?"Selections saved in this browser. WooCommerce confirms checkout pricing and stock.":enquiryOnly?"Your selections are saved in this browser.":"Online checkout is not enabled.":preview?"Saved items are available whenever you return to this browser.":"Saved in this browser only."}</p>}
    <div className={cart&&full&&items.length?styles.cartLayout:styles.shoppingBody}>{rows}{summary}</div>
    {full && <div className={styles.pageLinks}><Link href={cart?"/wishlist/":"/cart/"} onClick={close}>View {cart?"wishlist":"cart"}</Link><Link href="/shop/" onClick={close}>Continue shopping</Link><Link href="/privacy-policy/" onClick={close}>Privacy</Link></div>}
  </>;
}
function ShoppingPanel(){
  const {dialog,panel}=useShop(),cart=panel==="Cart";
  const close=()=>dialog.current?.close();
  return (
    <dialog ref={dialog} className={styles.panel} aria-labelledby="shopping-title"
      onClick={e=>{if(e.target===dialog.current)close();}}>
      <div>
        <header>
          <h2 id="shopping-title"><Icon heart={!cart}/>{cart&&enquiryOnly?"Enquiry bag":panel}</h2>
          <button aria-label="Close" onClick={close}><CloseIcon/></button>
        </header>
        <ShoppingBody cart={cart} close={close}/>
        <button className={styles.continue} onClick={close}>Continue browsing</button>
      </div>
    </dialog>
  );
}
export function ShoppingPage({cart}:{cart:boolean}){
  const {ready,lines,refresh,store}=useShop();
  const signature=lines.map(l=>keyFor(l)+":"+l.quantity).join(",");
  useEffect(()=>{if(cart&&ready&&store&&lines.length)void refresh(lines);},[cart,ready,signature,!!store]); // eslint-disable-line react-hooks/exhaustive-deps
  return <section className={styles.shoppingPage}><p className="label">{cart?"Your bag":"Saved for later"}</p><h1>{cart?"Shopping cart":"My wishlist"}</h1><p className="mb-4 text-ink-soft">{cart?"Review the products and quantities you selected.":"Keep your favourite pieces together."}</p>{ready?<ShoppingBody cart={cart} full/>:<p role="status">Loading your selections…</p>}</section>;
}
function Quantity({value,set,disabled,max=99}:{value:number;set:(n:number)=>void;disabled:boolean;max?:number}){
  return <div role="group" aria-label="Quantity" className={styles.quantity}><button type="button" disabled={disabled||value<=1} aria-label="Decrease quantity" onClick={()=>set(value-1)}>-</button><output>{value}</output><button type="button" disabled={disabled||value>=max} aria-label="Increase quantity" onClick={()=>set(value+1)}>+</button></div>;
}
export function CardWish(item:Pick){
  const {ready,saved,toggle,lookup}=useShop(),chosen=saved.some(s=>keyFor(s)===keyFor(item));
  return <button type="button" className={styles.cardWish} aria-label={(chosen?"Remove from wishlist: ":"Add to wishlist: ")+lookup(item.slug)?.name} aria-pressed={chosen} disabled={!ready} onClick={()=>toggle(item)}><Icon heart filled={chosen}/></button>;
}
export function SaveChoice(item:Pick){
  const {ready,saved,toggle,temporary}=useShop(),chosen=saved.some(s=>keyFor(s)===keyFor(item));
  return <div><button type="button" className={styles.save} disabled={!ready} aria-pressed={chosen} onClick={()=>toggle(item)}><Icon heart filled={chosen}/>{chosen?"Remove from wishlist":"Save to wishlist"}</button>{temporary&&<p className="text-sm">Browser storage unavailable. Saved for this visit only.</p>}</div>;
}

function useBuyNow(item:Pick, quantity:number, offer:Offer|undefined, onError:()=>void) {
  const {preview,store,catalog}=useShop();
  const [buying,setBuying]=useState(false);
  async function buyNow(){
    if(buying)return;
    setBuying(true);
    try {
      if(preview&&isLocal()){
        sessionStorage.setItem(directKey,JSON.stringify({...item,quantity}));
        window.location.assign(assetUrl("/checkout/")+"?buy=1");
        return;
      }
      if(!store||!offer?.available||!navigator.onLine)throw Error("Unavailable");
      const quote=await quoteCart(store,[{...item,quantity}],true);
      if(!quote.checkoutUrl || quote.offers[keyFor(item)].price.paise!==offer.price.paise || !navigator.onLine)
        throw Error("Recheck offer");
      window.location.assign(quote.checkoutUrl);
    } catch {
      onError();
      if(live)catalog.retry();
    } finally {
      setBuying(false);
    }
  }
  return {buyNow,buying};
}

export function CardPurchase({slug,option,href,hasChoices}:Pick & {href:string;hasChoices:boolean}){
  const {ready,preview,busy,store,lookup,catalog}=useShop();
  const [pilotOffer,setOffer]=useState<Offer>(),[failed,setFailed]=useState(false);
  const item={slug,option},mapped=!!store?.mapping[keyFor(item)];
  const offer=live?catalog.snapshot?.offers[keyFor(item)]:pilotOffer;
  const {buyNow,buying}=useBuyNow(item,1,offer,()=>setFailed(true));
  useEffect(()=>{
    if(live||!store||!mapped)return;
    let active=true;
    readOffer(store,{slug,option}).then(o=>{if(active)setOffer(o);}).catch(()=>{if(active)setFailed(true);});
    return()=>{active=false;};
  },[slug,option,mapped,store]);

  const product=lookup(slug);
  const listed=!live&&!store ? product?.listedPrice : undefined;
  const discount=offer?.regularPrice ? Math.floor(100*(offer.regularPrice.paise-offer.price.paise)/offer.regularPrice.paise) : 0;
  const canBuy=!hasChoices && !failed && (preview || (mapped && offer?.available));
  return <div className={styles.cardBuy}>
    {discount>0 ? <span className={styles.discount}>-{discount}%</span>
      : product?.badge && <span className={styles.discount}>{product.badge}</span>}
    <div className={styles.cardPrice}>
      {preview ? <strong>{sampleMoney()}</strong> : offer ? <>
        {offer.regularPrice && <del>{money(offer.regularPrice)}</del>}
        <strong>{money(offer.price)}</strong>
        <small>{offer.available?"Available":"Unavailable"}</small>
      </> : listed!==undefined ? <strong>{money({paise:Math.round(listed*100)})}</strong>
        : <span>{!live&&!store?"Price on enquiry":mapped&&!failed?"Checking price…":"Price unavailable"}</span>}
    </div>
    {failed && <small role="status">Check product details before ordering.</small>}
    {canBuy ? <button type="button" className={styles.cardAdd} aria-busy={buying} disabled={!ready||busy||buying} onClick={buyNow}>
      <Icon heart={false}/>{buying?"Checking…":"Buy Now"}
    </button> : <Link href={href} className={styles.cardAdd}>
      <Icon heart={false}/>{hasChoices?"Choose options":"View product"}
    </Link>}
  </div>;
}
export function ProductPurchase({slug,option,fallback,children}:{slug:string;option:string;fallback:ReactNode;children:ReactNode}){
  const {ready,preview,busy,lines,change,store,catalog,lookup}=useShop();
  const [qty,setQty]=useState(1),[pilotOffer,setOffer]=useState<Offer>(),[failed,setFailed]=useState(false),[attempt,setAttempt]=useState(0);
  const item={slug,option},mapped=!!store?.mapping[keyFor(item)];
  const offer=live?catalog.snapshot?.offers[keyFor(item)]:pilotOffer;
  useEffect(()=>{
    if(live||!store||!mapped)return;
    const shop=store;let seq=0;
    async function load(){if(document.hidden)return;const n=++seq;setFailed(false);setOffer(undefined);try{const o=await readOffer(shop,{slug,option});if(n===seq)setOffer(o);}catch{if(n===seq)setFailed(true);}}
    void load();const timer=setInterval(load,60000);document.addEventListener("visibilitychange",load);window.addEventListener("pageshow",load);
    return()=>{seq++;clearInterval(timer);document.removeEventListener("visibilitychange",load);window.removeEventListener("pageshow",load);};
  },[slug,option,mapped,attempt,store]);
  const {buyNow,buying}=useBuyNow(item,qty,offer,()=>setFailed(true));
  const existing=lines.find(l=>keyFor(l)===keyFor(item))?.quantity??0,max=offer?.max??99,locked=!ready||busy||buying||failed;
  const product=lookup(slug);
  const listed=!live&&!store ? product?.listedPrice : undefined;
  const price=preview?sampleMoney():offer?money(offer.price):listed!==undefined?money({paise:Math.round(listed*100)}):null;
  const discount=offer?.regularPrice ? Math.floor(100*(offer.regularPrice.paise-offer.price.paise)/offer.regularPrice.paise) : 0;
  const checkout=preview||mapped;
  const available=preview||!!offer?.available;
  const enquiry="/contact/?item="+encodeURIComponent(slug)+(option?"&variant="+encodeURIComponent(option):"");
  const controls=useRef<HTMLDivElement>(null);
  const [compact,setCompact]=useState(false);
  useEffect(()=>{
    const target=controls.current;
    if(!target || !window.IntersectionObserver)return;
    const footer=document.querySelector("footer");
    function sync(){
      const past=target!.getBoundingClientRect().bottom<0;
      setCompact(past&&(!footer||footer.getBoundingClientRect().top>=window.innerHeight));
    }
    const observer=new IntersectionObserver(sync);
    observer.observe(target);
    if(footer)observer.observe(footer);
    // A page jump can skip the controls entirely without crossing an observer threshold.
    document.addEventListener("scrollend",sync);
    return ()=>{
      observer.disconnect();
      document.removeEventListener("scrollend",sync);
    };
  },[]);
  return <div className={styles.buy}>
    <div role="status" className={styles.productPrice}>
      {offer?.regularPrice&&<del>{money(offer.regularPrice)}</del>}
      <strong>{price??(!live&&!store?"Price on enquiry":failed||!mapped?"Price unavailable":"Checking price…")}</strong>
      {discount>0&&<span>{discount}% off</span>}
      {offer&&<small>{offer.available?"Available":"Unavailable"}</small>}
    </div>
    {children}
    <div ref={controls} className={styles.productActions}>
      {checkout&&available && <div className={styles.purchaseRow}>
        <Quantity value={qty} max={max} disabled={locked} set={setQty}/>
        <button className={styles.addItem} disabled={locked||qty+existing>max} onClick={()=>change(item,qty,true)}>
          <Icon heart={false}/> Add to cart
        </button>
        <button className={styles.primary} aria-busy={buying} disabled={locked||qty>max} onClick={buyNow}>{buying?"Checking…":"Buy now"}</button>
      </div>}
      {(!checkout||preview)&&fallback}
      {enquiryOnly&&<div className={styles.purchaseRow}>
        <Quantity value={qty} max={99} disabled={locked||existing>=99} set={setQty}/>
        <button type="button" className={styles.addItem} disabled={locked||qty+existing>99} onClick={()=>change(item,qty,true)}>
          <Icon heart={false}/> Add to enquiry bag
        </button>
        <Link className={styles.primary} href={enquiry}>Ask about this item</Link>
      </div>}
      {!checkout&&!enquiryOnly&&<Link className={styles.primary} href={enquiry}>Ask about this item</Link>}
      <SaveChoice slug={slug} option={option}/>
      {!checkout && <p className={styles.availability}>{!live&&!store?"Contact us to confirm stock. ":""}Online checkout is unavailable.</p>}
      {failed&&<button className="underline" onClick={()=>{setFailed(false);if(live)catalog.retry();else setAttempt(x=>x+1);}}>Check again</button>}
    </div>
    {compact&&product&&<div className={styles.mobileDock}>
      <img src={assetUrl(product.thumbnail??product.featuredImage.src)} alt="" width={46} height={46}/>
      <div><p>{product.name}</p>{price&&<b>{price}</b>}</div>
      {!checkout?<Link href={enquiry}>Enquire</Link>:<button type="button" onClick={()=>{
        const first=controls.current?.querySelector<HTMLElement>("button:not(:disabled)");
        controls.current?.scrollIntoView({block:"center"});
        first?.focus({preventScroll:true});
      }}>Options</button>}
    </div>}
  </div>;
}
export function AccountPage(){
  const {ready,preview,saved,lines,store}=useShop();
  if(ready&&preview)return <LocalProfile savedCount={saved.length} cartCount={lines.reduce((n,l)=>n+l.quantity,0)}/>;
  return <section className={styles.shoppingPage}>
    <div className={styles.account}>
      <h1>My account</h1>
      {!ready?<p role="status">Loading…</p>:store?<><p>Manage orders, delivery addresses and your account on our test store.</p>
        <a className="btn mt-4" href={accountLink(store)}>Open test store account</a></>:
        <p>Sign-in is unavailable. You can still save your favourite pieces in this browser.</p>}
      <div className={styles.pageLinks}>
        <Link href="/wishlist/">Wishlist ({saved.length})</Link><Link href="/cart/">Shopping cart</Link>
      </div>
      <p>For guest orders, use the link in your confirmation if available, or <Link className="underline" href="/contact/">contact support</Link>.</p>
    </div>
  </section>;
}
function CheckoutReview(){
  const {lines,lookup,quote,refresh,store,note,busy,catalog}=useShop();
  const {count,subtotal,formatLine}=useBagTotals();
  const [coupon,setCoupon]=useState("");
  const signature=lines.map(l=>keyFor(l)+":"+l.quantity).join(",");
  useEffect(()=>{
    if(store)void refresh(lines);
  },[signature,!!store]); // eslint-disable-line react-hooks/exhaustive-deps

  return <section className={styles.review}>
    <div className={styles.reviewTop}>
      <Link href="/cart/"><span aria-hidden="true">←</span> Back to cart</Link>
      <img src={assetUrl(siteConfig.brand.logo.src)} alt={siteConfig.brand.name} width={56} height={56}/>
    </div>
    <h1>{enquiryOnly?"Review your enquiry":"Checkout"}</h1>
    <details className={styles.receipt} open>
      <summary><span>{enquiryOnly?"Your bag":"Order summary"} ({count})</span><strong>{subtotal}</strong></summary>
      {lines.map(line=>{
        const product=lookup(line.slug);
        const variant=product?.variants?.find(v=>v.id===line.option);
        const photo=variant?.imageIndex!==undefined?product?.images[variant.imageIndex]:undefined;
        const image=photo&&isProductPhoto(photo)?photo:product&&mainPhoto(product);
        return <div key={keyFor(line)} className={styles.receiptItem}>
          {image&&<img src={assetUrl(image.src)} alt="" width={58} height={58}/>}
          <div><b>{product?.name??"Unavailable item"}</b>
            <p>{variant&&variant.name+" · "}Qty {line.quantity}</p></div>
          <strong>{formatLine(line)??(enquiryOnly?"On enquiry":"—")}</strong>
        </div>;
      })}
      <div className={styles.summaryTotal}><span>Estimated subtotal</span><strong>{subtotal}</strong></div>
    </details>
    {live&&catalog.status!=="ready"&&<CatalogueStatus/>}
    {enquiryOnly?<div className={styles.reviewAction}>
      {note.trim()&&<blockquote>{note}</blockquote>}
      <h2>Check price and availability</h2>
      <p>Review your message and add contact details on the next page. This won’t place an order or reserve stock.</p>
      <Link className={styles.nextStep} href="/contact/?type=bag">Continue to enquiry <span aria-hidden="true">→</span></Link>
    </div>:store?<form className={styles.reviewAction} onSubmit={event=>{
      event.preventDefault();
      if(quote&&!busy)void refresh(lines,true,coupon);
    }}>
      <label>Coupon code (optional)
        <input value={coupon} onChange={event=>setCoupon(event.target.value)} maxLength={64} autoComplete="off"
          pattern="[A-Za-z0-9_\-]{1,64}" placeholder="Enter code" title="Use letters, numbers, underscores or hyphens"/>
      </label>
      <p>WooCommerce checks your code and calculates discounts, delivery and taxes at checkout.</p>
      <h2>Guest details</h2>
      <p>Enter your details on the hosted test store. No live payments.</p>
      <QuoteStatus/>
      {quote&&<button className={styles.nextStep} disabled={busy}>Continue to test checkout <span aria-hidden="true">→</span></button>}
    </form>:<p>Online checkout is unavailable.</p>}
    <div className={styles.reviewLinks}><Link href="/privacy-policy/">Privacy</Link><Link href="/terms/">Terms of use</Link></div>
  </section>;
}

export function CheckoutPage(){
  const {ready,preview,lines}=useShop();
  const [direct,setDirect]=useState<Line|null>(null);
  const [directRequested,setDirectRequested]=useState(false);
  useEffect(()=>{
    if(!ready||!preview||!isLocal())return;
    const frame=requestAnimationFrame(()=>{
      if(new URLSearchParams(location.search).get("buy")!=="1")return;
      setDirectRequested(true);
      try{const data=JSON.parse(sessionStorage.getItem(directKey)??"null");if(data&&validLine(data))setDirect({slug:data.slug,option:data.option,quantity:data.quantity});}catch{}
    });
    return()=>cancelAnimationFrame(frame);
  },[ready,preview]);
  if(ready&&!preview&&lines.length)return <CheckoutReview/>;
  const orderLines=directRequested?(direct?[direct]:[]):lines;
  return <section className={styles.shoppingPage}><Link href="/cart/" className="text-sm underline">Back to cart</Link><h1>Checkout</h1>{!ready?<p>Loading.</p>:!orderLines.length?<div className={styles.empty}><h2>Your cart is empty</h2><Link href="/shop/" className="btn">Explore products</Link></div>:<LocalCheckout lines={orderLines}/>}</section>;
}
