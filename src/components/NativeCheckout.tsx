"use client";
import {useState,useRef,type FormEvent} from "react";
import {prepareCheckout,selectDelivery,createOrder,preparePayment,verifyPayment,checkoutMoney,type Address,type CheckoutCart,type Order,type CheckoutPayment,type PaymentResult} from "@/lib/native-checkout";
import type {Line,Quote,WooSettings} from "@/lib/woocommerce";
import styles from "./Shopping.module.css";

const states=[["AN","Andaman and Nicobar Islands"],["AP","Andhra Pradesh"],["AR","Arunachal Pradesh"],["AS","Assam"],["BR","Bihar"],["CH","Chandigarh"],["CT","Chhattisgarh"],["DH","Dadra and Nagar Haveli and Daman and Diu"],["DL","Delhi"],["GA","Goa"],["GJ","Gujarat"],["HR","Haryana"],["HP","Himachal Pradesh"],["JK","Jammu and Kashmir"],["JH","Jharkhand"],["KA","Karnataka"],["KL","Kerala"],["LA","Ladakh"],["LD","Lakshadweep"],["MP","Madhya Pradesh"],["MH","Maharashtra"],["MN","Manipur"],["ML","Meghalaya"],["MZ","Mizoram"],["NL","Nagaland"],["OD","Odisha"],["PY","Puducherry"],["PB","Punjab"],["RJ","Rajasthan"],["SK","Sikkim"],["TN","Tamil Nadu"],["TS","Telangana"],["TR","Tripura"],["UP","Uttar Pradesh"],["UK","Uttarakhand"],["WB","West Bengal"]];
type RazorpayOptions={key:string;order_id:string;amount:number;currency:"INR";name:string;description:string;prefill:{name:string;email:string;contact:string};handler:(response:{razorpay_payment_id:string;razorpay_order_id:string;razorpay_signature:string})=>void;modal:{ondismiss:()=>void;escape:boolean;confirm_close:boolean};redirect:false;theme:{color:string}};
type RazorpayInstance={open:()=>void;on:(event:string,cb:()=>void)=>void};
type RazorpayWindow=Window&{Razorpay?:new(options:RazorpayOptions)=>RazorpayInstance};
let scriptPromise:Promise<NonNullable<RazorpayWindow["Razorpay"]>>|undefined;
function loadRazorpay(){
  const existing=(window as RazorpayWindow).Razorpay;if(existing)return Promise.resolve(existing);
  if(!scriptPromise)scriptPromise=new Promise((resolve,reject)=>{
    const s=document.createElement("script");s.src="https://checkout.razorpay.com/v1/checkout.js";s.async=true;
    const fail=()=>{s.remove();scriptPromise=undefined;reject(Error("Could not load secure payment popup."));};
    const timeout=window.setTimeout(fail,15000);
    s.onload=()=>{clearTimeout(timeout);const ctor=(window as RazorpayWindow).Razorpay;if(ctor)resolve(ctor);else fail();};
    s.onerror=()=>{clearTimeout(timeout);fail();};document.head.append(s);
  });
  return scriptPromise;
}
const fields: {key:keyof Address;label:string;auto:string;required?:boolean;type?:string;pattern?:string;max?:number}[]=[
  {key:"first_name",label:"First name",auto:"given-name",required:true},{key:"last_name",label:"Last name",auto:"family-name",required:true},
  {key:"email",label:"Email address",auto:"email",type:"email",required:true},{key:"phone",label:"Mobile number",auto:"tel",type:"tel",required:true},
  {key:"address_1",label:"Address",auto:"address-line1",required:true},{key:"address_2",label:"Apartment / landmark (optional)",auto:"address-line2"},
  {key:"city",label:"City",auto:"address-level2",required:true},{key:"postcode",label:"PIN code",auto:"postal-code",required:true,pattern:"[1-9][0-9]{5}",max:6},
];
export function NativeCheckout({store,lines,quote,onPaid,onRequote}:{store:WooSettings;lines:Line[];quote?:Quote;onPaid:()=>void;onRequote:()=>void}){
  const [address,setAddress]=useState<Address>({first_name:"",last_name:"",email:"",phone:"",address_1:"",address_2:"",city:"",state:"",postcode:"",country:"IN"});
  const [coupon,setCoupon]=useState(""),[cart,setCart]=useState<CheckoutCart>(),[order,setOrder]=useState<Order>(),[payment,setPayment]=useState<CheckoutPayment>();
  const [status,setStatus]=useState(""),[working,setWorking]=useState(false),[paid,setPaid]=useState(false),[attempted,setAttempted]=useState(false),[consent,setConsent]=useState(false);
  const lock=useRef(false);
  const update=(key:keyof Address,value:string)=>{setAddress(a=>({...a,[key]:value}));setCart(undefined);setConsent(false);};
  const work=async(fn:()=>Promise<void>)=>{
    if(lock.current)return;
    lock.current=true;setWorking(true);setStatus("");
    try{await fn();}catch{setStatus("Could not complete this step. Check your details and connection. If charged, do not pay again; use Check payment status.");}
    finally{lock.current=false;setWorking(false);}
  };
  async function prepare(e:FormEvent){e.preventDefault();if(!quote||order)return;
    await work(async()=>{try{setCart(await prepareCheckout(store,lines,quote,address,coupon));setConsent(false);}
      catch{setCart(undefined);onRequote();throw Error("Checkout unavailable");}});
  }
  async function confirm(o:Order,result?:PaymentResult){
    await work(async()=>{
      if(await verifyPayment(store,o,result)){setPaid(true);setStatus("Payment confirmed.");onPaid();}
      else setStatus("Payment is not yet confirmed. Do not pay again if charged. Check payment status shortly.");
    });
  }
  async function open(o:Order,p:CheckoutPayment){
    const Razorpay=await loadRazorpay();
    const instance=new Razorpay({key:p.key,order_id:p.providerOrder,amount:p.amount,currency:"INR",name:"LovyBee",
      description:"Order "+o.id,prefill:{name:address.first_name+" "+address.last_name,email:address.email,contact:address.phone},
      handler:r=>void confirm(o,{payment_id:r.razorpay_payment_id,order_id:r.razorpay_order_id,signature:r.razorpay_signature}),
      modal:{ondismiss:()=>setStatus("Payment window closed. Check payment status before trying again."),escape:true,confirm_close:true},
      redirect:false,theme:{color:"#805367"}});
    instance.on("payment.failed",()=>setStatus("Payment was not confirmed. Check payment status before retrying."));
    instance.open();
  }
  async function pay(){
    if(!cart||!consent||!quote||cart.quote.fingerprint!==quote.fingerprint||order||attempted)return;
    await work(async()=>{
      // Load the provider script before placing an order; avoid a pending order if the popup itself cannot load.
      await loadRazorpay();
      const o=await createOrder(store,lines,cart,()=>setAttempted(true));setOrder(o);
      const p=await preparePayment(store,o);setPayment(p);
      await open(o,p);
    });
  }
  if(paid)return <div className={styles.reviewAction} role="status"><h2>Payment confirmed</h2><p>Order reference: {order?.id} · {order?checkoutMoney(order.amount):""}. Keep this reference for support.</p><a className={styles.nextStep} href="/shop/">Continue shopping</a></div>;
  return <section className={styles.reviewAction} aria-label="Secure checkout details">
    <h2>{order?"Your payment":"Delivery and contact details"}</h2>
    {!order&&!attempted&&<form onSubmit={prepare} className={styles.checkoutForm}>
      <fieldset disabled={working}><legend className="sr-only">Delivery details (India)</legend>
        {fields.map(f=><label key={f.key}>{f.label}<input value={address[f.key]} autoComplete={f.auto} type={f.type??"text"} required={f.required} maxLength={f.max??200} pattern={f.pattern} inputMode={f.key==="postcode"?"numeric":undefined} onChange={e=>update(f.key,e.target.value)}/></label>)}
        <label>State / Union Territory<select value={address.state} required autoComplete="address-level1" onChange={e=>update("state",e.target.value)}><option value="">Select your state</option>{states.map(([code,name])=><option key={code} value={code}>{name}</option>)}</select></label>
        <label>Country<input value="India" readOnly autoComplete="country-name"/></label>
        <label>Coupon code (optional)<input value={coupon} maxLength={64} pattern="[A-Za-z0-9_\-]{1,64}" autoComplete="off" onChange={e=>{setCoupon(e.target.value);setCart(undefined);setConsent(false);}}/></label>
      </fieldset>
      <button type="submit" disabled={working||!quote} className={styles.nextStep}>{working?"Checking…":"Calculate delivery and total"}</button>
    </form>}
    {cart&&!order&&!attempted&&<div className={styles.checkoutForm}>
      {!!cart.rates.length&&<fieldset disabled={working}><legend>Delivery option</legend>{cart.rates.map(r=><label key={r.id} className={styles.checkoutChoice}><input type="radio" name="delivery" checked={r.selected} onChange={()=>void work(async()=>{setCart(await selectDelivery(store,lines,cart,r));setConsent(false);})}/><span>{r.name} · {checkoutMoney(r.price)}</span></label>)}</fieldset>}
      <dl className={styles.checkoutTotals}><div><dt>Delivery</dt><dd>{checkoutMoney(cart.shipping)}</dd></div><div><dt>Tax</dt><dd>{checkoutMoney(cart.tax)}</dd></div><div><dt>Discount</dt><dd>{checkoutMoney(cart.discount)}</dd></div><div><dt>Total to pay (INR)</dt><dd>{checkoutMoney(cart.total)}</dd></div></dl>
      <label className={styles.checkoutChoice}><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/><span>I agree to the <a href="/terms/" target="_blank" rel="noopener noreferrer">terms</a> and <a href="/shipping-returns/" target="_blank" rel="noopener noreferrer">shipping and returns policy</a>.</span></label>
      <button type="button" className={styles.nextStep} disabled={working||!consent||cart.quote.fingerprint!==quote?.fingerprint} onClick={()=>void pay()}>Pay {checkoutMoney(cart.total)} with Razorpay</button>
      <p>Payment opens a secure popup here. Some banks or UPI apps require an additional authentication step. Card details are entered only with Razorpay.</p>
    </div>}
    {attempted&&!order&&<p role="alert">Order creation could not be confirmed. Do not submit again or pay if charged. Please contact support to check your order before making another attempt.</p>}
    {order&&<><p>Order reference: {order.id} · {checkoutMoney(order.amount)}</p><button className={styles.nextStep} type="button" disabled={working} onClick={()=>void confirm(order)}>Check payment status</button>
    {<button type="button" className="btn" disabled={working} onClick={()=>void work(async()=>{const p=await preparePayment(store,order);setPayment(p);await open(order,p);})}>{payment?"Reopen payment popup":"Open payment popup"}</button>}
    <p>If you have been charged or payment is pending, do not make another order. Contact support with this order reference.</p></>}
    {status&&<p role="status">{status}</p>}
  </section>;
}
