"use client";
import Link from "next/link";
import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from "react";
import {getProductBySlug,productHref} from "@/lib/catalog";
import {live} from "@/lib/live-catalog";
import {useCatalog} from "./LiveCatalog";
import {assetUrl} from "@/lib/assets";
import {isProductPhoto,mainPhoto} from "@/lib/productMedia";
import {store as pilotStore,readOffer,quoteCart,money,validPick,validQuantity,keyFor,accountLink,type Pick,type Line,type Quote,type Offer} from "@/lib/woocommerce";
import {CloseIcon} from "./BrandIcons";
import {LocalProfile,LocalCheckout} from "@/components/LocalDemo";
import styles from "./Shopping.module.css";

type Panel="Wishlist"|"Cart";
const SAMPLE_UNIT=450;
const sampleMoney=(qty=1)=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(SAMPLE_UNIT*qty);
const directKey="lovybee.local-buy-intent.v1";
const wishlistKey="lovybee.wishlist.v1"+(live?"."+live.origin:"");
const cartKey="lovybee.woo.cart.v1."+(live?.origin??pilotStore?.origin??"local-preview");
const isLocal=()=>process.env.NEXT_PUBLIC_LOVYBEE_LOCAL_SAMPLE==="1"&&typeof location!=="undefined"&&["localhost","127.0.0.1","[::1]"].includes(location.hostname);
function readList<T extends Pick>(key:string,valid:(item:T)=>boolean):T[]{
  const data=JSON.parse(localStorage.getItem(key)??"[]");
  if(!Array.isArray(data)||data.length>80)return [];
  return Array.from(new Map(data.filter(item=>item&&valid(item)).map(item=>[keyFor(item),{slug:item.slug,option:item.option,...(key===cartKey?{quantity:item.quantity}:{})}])).values()) as T[];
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
  const lock=useRef(false);
  const revision=useRef(0);
  useEffect(()=>{
    const frame=requestAnimationFrame(()=>{
      const local=isLocal()&&!pilotStore&&!live;
      setPreview(local);
      try{
        setSaved(readList<Pick>(wishlistKey,validSaved));
        if(pilotStore||live?.checkout||local)setLines(readList<Line>(cartKey,validLine).slice(0,40));
      }catch{setTemporary(true);}
      setReady(true);
    });
    function sync(event:StorageEvent){
      if(event.storageArea!==localStorage||event.key!==null&&event.key!==cartKey&&event.key!==wishlistKey)return;
      try{
        if(event.key===null||event.key===wishlistKey)setSaved(readList<Pick>(wishlistKey,validSaved));
        if((pilotStore||live?.checkout||isLocal())&&(event.key===null||event.key===cartKey)){
          revision.current++;
          setQuote(undefined);
          setLines(readList<Line>(cartKey,validLine).slice(0,40));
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
  async function refresh(next:Line[],checkout=false){
    if(lock.current||!store)return;
    const reviewed=quote;
    const version=revision.current;
    setMessage("");setQuote(undefined);
    if(!next.length)return;
    lock.current=true;setBusy(true);
    try{
      const result=await quoteCart(store,next,checkout);
      const persisted=fresh(cartKey,validLine,next);
      if(version!==revision.current||JSON.stringify(persisted)!==JSON.stringify(next)){setMessage("Your cart changed. Review the updated selections.");return;}
      if(checkout&&result.checkoutUrl){
        if(reviewed?.fingerprint===result.fingerprint&&(dialog.current?.open||location.pathname.replace(/\/$/,"").endsWith("/cart"))){
          // No client-side paid state. The hosted checkout calculates authoritative final totals.
          window.location.assign(result.checkoutUrl);return;
        }
        setMessage("A price or selection changed. Review the current subtotal before continuing.");
      }
      setQuote({...result,checkoutUrl:undefined});
    }catch{setMessage("WooCommerce couldn't verify these selections. Review stock and quantities, then retry.");}
    finally{lock.current=false;setBusy(false);}
  }
  function show(tab:Panel){setPanel(tab);if(!dialog.current?.open)dialog.current?.showModal();if(tab==="Cart")void refresh(lines);}
  // A cart update must refresh the new selections, not the previous render's lines.
  function update(item:Pick,qty:number,relative=false){
    if(!ready||lock.current||!validSaved(item)||(qty!==0&&((!store&&!preview)||!validQuantity(qty)||(store&&!store.mapping[keyFor(item)]))))return;
    const current=fresh(cartKey,validLine,lines);
    if(relative)qty+=(current.find(l=>keyFor(l)===keyFor(item))?.quantity??0);
    if(qty!==0&&(!validQuantity(qty)||(live&&qty>(catalog.snapshot?.offers[keyFor(item)]?.max??0)))){setMessage("Quantity unavailable.");return;}
    const next=current.filter(l=>keyFor(l)!==keyFor(item));
    if(qty)next.push({...item,quantity:qty});
    if(next.length>40)return;
    next.sort((a,b)=>keyFor(a).localeCompare(keyFor(b)));
    revision.current++;setLines(next);persist(cartKey,next);setPanel("Cart");if(!dialog.current?.open&&!location.pathname.replace(/\/$/,"").endsWith("/cart"))dialog.current?.showModal();
    setQuote(undefined);if(store)void refresh(next);
  }
  const currentQuote=live&&(!store||quote&&lines.some(l=>{const offer=catalog.snapshot?.offers[keyFor(l)];const previous=quote.offers[keyFor(l)];return !offer?.available||!previous||offer.id!==previous.id||offer.price.paise!==previous.price.paise||l.quantity>offer.max;}))?undefined:quote;
  return {ready,preview,temporary,saved,lines,panel,dialog,quote:currentQuote,busy,message,toggle,show,change:update,refresh,store,lookup,catalog};
}
const Shopping=createContext<ReturnType<typeof useShoppingState>|null>(null);
const useShop=()=>useContext(Shopping)!;
export function ShoppingProvider({children}:{children:ReactNode}){
  const state=useShoppingState();
  return <Shopping.Provider value={state}>{state.ready&&(state.preview||state.store)&&<div className={styles.storeNotice} role="region" aria-label="Store environment">{state.preview?"Development store · prices and account data are illustrative · orders disabled":"Test store · no live payments"}</div>}{children}<ShoppingPanel/></Shopping.Provider>;
}
function Icon({heart,filled=false}:{heart:boolean;filled?:boolean}){
  return <svg width="20" height="20" viewBox="0 0 24 24" fill={filled?"currentColor":"none"} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">{heart?<path d="M12 21 3 12C-2 5 7 0 12 6c5-6 14-1 9 6Z"/>:<path d="M4 7h16l1 14H3L4 7Zm4 2V6a4 4 0 0 1 8 0v3"/>}</svg>;
}
export function ShoppingNav({onOpen}:{onOpen:()=>void}){
  const {show,saved,lines,ready}=useShop();
  return (["Wishlist","Cart"] as const).map(tab=>{
    const count=tab==="Wishlist"?saved.length:lines.reduce((sum,l)=>sum+l.quantity,0);
    return <button key={tab} type="button" aria-label={tab} title={tab} disabled={!ready} aria-haspopup="dialog" className={styles.nav} onClick={()=>{onOpen();show(tab);}}><Icon heart={tab==="Wishlist"}/>{count>0&&<small>{count>99?"99+":count}</small>}</button>;
  });
}
export function AccountNav(){
  const {ready,preview,store}=useShop();
  if(!ready||(!store&&!preview))return null;
  return <Link href="/account/" className={styles.nav} aria-label="My account" title="My account"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg></Link>;
}
function ShoppingBody({cart,close,full=false}:{cart:boolean;close?:()=>void;full?:boolean}){
  const {saved,lines,busy,message,quote,preview,temporary,toggle,change,refresh,store,lookup}=useShop();
  const items=cart?lines:saved;
  const count=lines.reduce((n,l)=>n+l.quantity,0);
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
      const existing=lines.find(l=>keyFor(l)===keyFor(item))?.quantity??0;
      const allowed=preview||!!store?.mapping[keyFor(item)];
      return <article key={keyFor(item)} className={styles.row}>
        <Link className={styles.rowImage} href={href} onClick={close}>{image?<img alt={product.name} src={assetUrl(image.src)}/>:<span>Image coming soon</span>}</Link>
        <div className={styles.lineInfo}>
          <Link href={href} onClick={close}>{product.name}</Link>{variant&&<p>{variant.name}</p>}
          {preview?<p className={styles.linePrice}>{sampleMoney()} {cart&&<small>/ item</small>}</p>:cart&&offer?<p className={styles.linePrice}>{money(offer.price)} each</p>:null}
          <div className={styles.actions}>
            {cart?<Quantity value={qty} max={offer?.max??99} disabled={busy} set={n=>change(item,n)}/>:allowed&&<button className="btn" disabled={busy||existing>=99} onClick={()=>change(item,1,true)}>Add to cart</button>}
            <button disabled={cart&&busy} className={styles.remove} onClick={()=>cart?change(item,0):toggle(item)}>Remove</button>
          </div>
          {cart&&<button className={styles.remove} onClick={()=>toggle(item)}>{saved.some(s=>keyFor(s)===keyFor(item))?"Remove from wishlist":"Save to wishlist"}</button>}
        </div>
        {cart&&<strong className={styles.lineTotal}>{preview?sampleMoney(qty):offer?money({paise:offer.price.paise*qty}):"—"}</strong>}
      </article>;
    })}
  </div>;
  const summary=cart&&!!lines.length?<aside className={styles.summary} aria-label="Order summary">
    <h2>Order summary</h2><div className={styles.summaryLine}><span>Items ({count})</span><strong>{preview?sampleMoney(count):quote?money(quote.subtotal):"—"}</strong></div><div className={styles.summaryLine}><span>Delivery</span><span>At checkout</span></div>
    {preview?<><div className={styles.summaryTotal}><span>Subtotal</span><strong>{sampleMoney(count)}</strong></div><p>Delivery charges and applicable taxes are calculated at checkout.</p><Link href="/checkout/" className="btn" onClick={close}>Proceed to checkout</Link></>:store?<div aria-live="polite">
      {busy&&<p>Checking with WooCommerce…</p>}{message&&<p role="status">{message}</p>}
      {quote&&<><div className={styles.summaryTotal}><span>Estimated subtotal</span><strong>{money(quote.subtotal)}</strong></div><p>Final taxes, shipping, discounts and stock are confirmed at hosted checkout.</p><button className="btn" disabled={busy} onClick={()=>refresh(lines,true)}>Continue to test checkout</button></>}
      {!quote&&!busy&&<button className="btn" onClick={()=>refresh(lines)}>Retry cart</button>}
    </div>:<p>Checkout is unavailable.</p>}
  </aside>:null;
  return <>
    <p className="text-sm text-ink-soft">{temporary?"Browser storage unavailable. Changes last only until you reload.":cart?preview?"Review your shopping bag and update quantities before checkout.":store?"Selections saved in this browser. WooCommerce confirms checkout pricing and stock.":"Online checkout is not enabled.":preview?"Saved items are available whenever you return to this browser.":"Saved in this browser only."}</p>
    <div className={cart&&full&&items.length?styles.cartLayout:styles.shoppingBody}>{rows}{summary}</div>
    <div className={styles.pageLinks}><Link href={cart?"/wishlist/":"/cart/"} onClick={close}>View {cart?"wishlist":"cart"}</Link><Link href="/shop/" onClick={close}>Continue shopping</Link><Link href="/privacy-policy/" onClick={close}>Privacy</Link></div>
  </>;
}
function ShoppingPanel(){
  const {dialog,panel}=useShop(),cart=panel==="Cart";
  const close=()=>dialog.current?.close();
  return <dialog ref={dialog} className={styles.panel} aria-labelledby="shopping-title" onClick={e=>{if(e.target===dialog.current)close();}}><div><header><h2 id="shopping-title">{panel}</h2><button aria-label="Close" onClick={close}><CloseIcon/></button></header><ShoppingBody cart={cart} close={close}/><Link className="btn mt-4" href={cart?"/cart/":"/wishlist/"} onClick={close}>View full {panel.toLowerCase()}</Link><button className="mt-5 underline underline-offset-4" onClick={close}>Continue browsing</button></div></dialog>;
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
export function CardPurchase({slug,option,href}:{slug:string;option:string;href:string}){
  const {ready,preview,lines,busy,change,store,lookup,catalog}=useShop();
  const [pilotOffer,setOffer]=useState<Offer>(),[failed,setFailed]=useState(false);
  const item={slug,option},mapped=!!store?.mapping[keyFor(item)];
  const offer=live?catalog.snapshot?.offers[keyFor(item)]:pilotOffer;
  useEffect(()=>{
    if(live||!store||!mapped)return;
    let active=true;
    readOffer(store,{slug,option}).then(o=>{if(active)setOffer(o);}).catch(()=>{if(active)setFailed(true);});
    return()=>{active=false;};
  },[slug,option,mapped,store]);
  const existing=lines.find(l=>keyFor(l)===keyFor(item))?.quantity??0;
  const available=preview||!!offer?.available;
  return <div className={styles.cardBuy}>
    {preview?<div className={styles.cardPrice}><strong>{sampleMoney()}</strong></div>:offer?<div className={styles.cardPrice}><strong>{money(offer.price)}</strong><small>{offer.available?"Available":"Unavailable"}</small></div>:mapped?<p className="text-xs">{failed?"Price unavailable":"Checking price…"}</p>:<p className="text-xs">View product details</p>}
    {(preview||mapped)?<button className={styles.cardAdd} type="button" disabled={!ready||busy||!available||existing>=(offer?.max??99)} aria-label={(available?"Add to cart: ":"Unavailable: ")+lookup(slug)?.name} onClick={()=>change(item,1,true)}>{available?"Add to cart":"Unavailable"}</button>:<Link href={href} className={styles.cardAdd}>View product</Link>}
  </div>;
}
export function SaveChoice(item:Pick){
  const {ready,saved,toggle,temporary}=useShop(),chosen=saved.some(s=>keyFor(s)===keyFor(item));
  return <div><button type="button" className={styles.save} disabled={!ready} aria-pressed={chosen} onClick={()=>toggle(item)}><Icon heart filled={chosen}/>{chosen?"Remove from wishlist":"Save to wishlist"}</button>{temporary&&<p className="text-sm">Browser storage unavailable. Saved for this visit only.</p>}</div>;
}
export function ProductPurchase({slug,option,fallback}:{slug:string;option:string;fallback:ReactNode}){
  const {ready,preview,busy,lines,change,store,catalog}=useShop();
  const [qty,setQty]=useState(1),[pilotOffer,setOffer]=useState<Offer>(),[failed,setFailed]=useState(false),[attempt,setAttempt]=useState(0),[buying,setBuying]=useState(false);
  const item={slug,option},mapped=!!store?.mapping[keyFor(item)];
  const offer=live?catalog.snapshot?.offers[keyFor(item)]:pilotOffer;
  useEffect(()=>{
    if(live||!store||!mapped)return;
    const shop=store;let seq=0;
    async function load(){if(document.hidden)return;const n=++seq;setFailed(false);setOffer(undefined);try{const o=await readOffer(shop,{slug,option});if(n===seq)setOffer(o);}catch{if(n===seq)setFailed(true);}}
    void load();const timer=setInterval(load,60000);document.addEventListener("visibilitychange",load);window.addEventListener("pageshow",load);
    return()=>{seq++;clearInterval(timer);document.removeEventListener("visibilitychange",load);window.removeEventListener("pageshow",load);};
  },[slug,option,mapped,attempt,store]);
  const existing=lines.find(l=>keyFor(l)===keyFor(item))?.quantity??0,max=offer?.max??99,locked=!ready||busy||buying;
  if(!preview&&!mapped)return <>{live&&offer&&<p role="status"><strong>{money(offer.price)}</strong> · {offer.available?"Available":"Unavailable"}</p>}{fallback}<p className="mt-2 text-sm">Online checkout is not available yet.</p></>;
  return <div className={styles.buy}>
    <p className="label">Price</p>
    <p role="status">{preview?<><strong>{sampleMoney()}</strong></>:failed?"Unable to verify price or stock.":!offer?"Checking price and stock…":<><strong>{money(offer.price)}</strong> · {offer.available?"Available":"Unavailable"}</>}</p>
    {(preview||offer?.available)&&<><Quantity value={qty} max={max} disabled={locked} set={setQty}/><div className={styles.actions}>
      <button className="btn" disabled={locked||qty+existing>max} onClick={()=>change(item,qty,true)}>Add to cart</button>
      <button className="btn" disabled={locked||qty>max} onClick={async()=>{if(preview&&isLocal()){try{sessionStorage.setItem(directKey,JSON.stringify({...item,quantity:qty}));window.location.assign(assetUrl("/checkout/")+"?buy=1");}catch{setFailed(true);}return;}if(!store||!offer?.available)return;setBuying(true);setFailed(false);try{const q=await quoteCart(store,[{...item,quantity:qty}],true);if(q.offers[keyFor(item)].price.paise!==offer.price.paise){setOffer(q.offers[keyFor(item)]);if(live)catalog.retry();setFailed(true);return;}window.location.assign(q.checkoutUrl!);}catch{setFailed(true);}finally{setBuying(false);}}}>{buying?"Checking…":"Buy now"}</button></div>
      </>}
    {failed&&<button className="underline" onClick={()=>setAttempt(x=>x+1)}>Check again</button>}
    {preview&&fallback}
  </div>;
}
export function AccountPage(){
  const {ready,preview,saved,lines,store}=useShop();
  if(ready&&preview)return <LocalProfile savedCount={saved.length} cartCount={lines.reduce((n,l)=>n+l.quantity,0)}/>;
  return <section className={styles.shoppingPage}><p className="label">Customer account</p><h1>My account</h1>{!ready?<p>Loading…</p>:store?<><p>Sign in securely on our WooCommerce test store for orders, saved addresses and account details.</p><a className="btn mt-4" href={accountLink(store)}>Open test store account</a></>:<p>Customer accounts are not available yet.</p>}<p className="mt-6">Guest checkout will remain available. For a guest order, use the private link in your order confirmation or <Link href="/contact/">contact support</Link>.</p></section>;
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
  const orderLines=directRequested?(direct?[direct]:[]):lines;
  return <section className={styles.shoppingPage}><Link href="/cart/" className="text-sm underline">Back to cart</Link><h1>Checkout</h1>{!ready?<p>Loading.</p>:!preview?<p>Review your cart to continue to the connected store. No payment is processed here.</p>:!orderLines.length?<div className={styles.empty}><h2>Your cart is empty</h2><Link href="/shop/" className="btn">Explore products</Link></div>:<LocalCheckout lines={orderLines}/>}</section>;
}
