import {keyFor,money,quoteCart,readStoreJson,type Line,type Quote,type WooSettings} from "./woocommerce";

export type Address={first_name:string;last_name:string;email:string;phone:string;address_1:string;address_2:string;city:string;state:string;postcode:string;country:"IN"};
export type ShippingRate={packageId:number;id:string;name:string;price:number;selected:boolean};
export type CheckoutCart={token:string;address:Address;total:number;shipping:number;tax:number;discount:number;rates:ShippingRate[];needsShipping:boolean;quote:Quote;coupon:string};
export type Order={id:number;key:string;amount:number};
export type CheckoutPayment={key:string;providerOrder:string;amount:number};
export type PaymentResult={payment_id:string;order_id:string;signature:string};
const int=(v:unknown)=>typeof v==="string"&&/^\d{1,12}$/.test(v)?Number(v):NaN;
const validToken=(v:string)=>/^[\w.-]{20,4096}$/.test(v);
const id=(v:unknown)=>typeof v==="number"&&Number.isSafeInteger(v)&&v>0;
function validOrigin(origin:string){
  return origin==="https://store.lovybee.com"||origin==="https://staging.lovybee.com"||process.env.NEXT_PUBLIC_WOO_CATALOG_MODE==="staging-checkout"&&process.env.NEXT_PUBLIC_WOO_CATALOG_ORIGIN===origin;
}
export function validateAddress(a:Address){
  if(a.country!=="IN"||!a.first_name.trim()||!a.last_name.trim()||!/^\S+@\S+\.\S+$/.test(a.email)||
    !/^(?:\+91)?[6-9]\d{9}$/.test(a.phone.replace(/\s/g,""))||!a.address_1.trim()||!a.city.trim()||
    !/^[A-Z]{2}$/.test(a.state)||!(/^[1-9]\d{5}$/).test(a.postcode)||Object.values(a).some(x=>x.length>200))throw Error("Check your delivery and contact details.");
  return {...a,phone:a.phone.replace(/\s/g,"")};
}
async function request(shop:WooSettings,path:string,method:"GET"|"POST",token?:string,body?:object){
  if(!validOrigin(shop.origin)||token&&!validToken(token))throw Error("Checkout unavailable");
  const r=await fetch(shop.origin+"/wp-json/"+path,{method,headers:{Accept:"application/json",...(token?{"Cart-Token":token}:{}),...(body?{"Content-Type":"application/json"}:{})},...(body?{body:JSON.stringify(body)}:{}),credentials:"omit",cache:"no-store",redirect:"error",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(25000)});
  return {value:await readStoreJson(r) as Record<string,unknown>,token:r.headers.get("Cart-Token")??token??""};
}
type RawCart={items?:{id:number;quantity:number}[];totals?:Record<string,unknown>;needs_shipping?:boolean;shipping_rates?:{package_id:number;shipping_rates?:{rate_id:string;name:string;price:string;currency_code:string;currency_minor_unit:number;selected:boolean}[]}[]};
function parseCart(value:Record<string,unknown>,token:string,shop:WooSettings,lines:Line[],address:Address,quote:Quote,coupon:string):CheckoutCart{
  const c=value as RawCart,t=c.totals;
  if(!validToken(token)||!t||t.currency_code!=="INR"||t.currency_minor_unit!==2||typeof c.needs_shipping!=="boolean"||
    !Array.isArray(c.items)||c.items.length!==lines.length||
    lines.some(l=>{const m=shop.mapping[keyFor(l)];return !m||c.items?.filter(x=>x.id===m.id&&x.quantity===l.quantity).length!==1;}))throw Error("WooCommerce cart mismatch");
  const total=int(t.total_price),shipping=int(t.total_shipping),tax=int(t.total_tax),discount=int(t.total_discount);
  if(![total,shipping,tax,discount].every(Number.isSafeInteger)||total<=0)throw Error("Checkout total unavailable");
  const rates=(c.shipping_rates??[]).flatMap(p=>{
    if(!Number.isSafeInteger(p.package_id)||p.package_id<0||!Array.isArray(p.shipping_rates))throw Error("Invalid delivery package");
    return p.shipping_rates.map(r=>{
      const price=int(r.price);
      if(!Number.isSafeInteger(price)||r.currency_code!=="INR"||r.currency_minor_unit!==2||typeof r.rate_id!=="string"||
        !/^[a-zA-Z0-9:_-]{1,100}$/.test(r.rate_id)||typeof r.name!=="string"||typeof r.selected!=="boolean")throw Error("Invalid delivery option");
      return {packageId:p.package_id,id:r.rate_id,name:r.name.slice(0,120),price,selected:r.selected};
    });
  });
  if(c.needs_shipping&&(!rates.length||new Set(rates.map(r=>r.packageId)).size!==1))throw Error("Delivery unavailable for this address.");
  if(c.needs_shipping&&rates.filter(r=>r.selected).length!==1)throw Error("Select a delivery option");
  return {token,address,total,shipping,tax,discount,rates,needsShipping:c.needs_shipping,quote,coupon};
}
function shippingAddress(a:Address){
  return {first_name:a.first_name,last_name:a.last_name,address_1:a.address_1,address_2:a.address_2,city:a.city,state:a.state,postcode:a.postcode,country:a.country};
}
export async function prepareCheckout(shop:WooSettings,lines:Line[],reviewed:Quote,address:Address,coupon:string){
  const a=validateAddress(address);
  if(coupon&&!/^[A-Za-z0-9_-]{1,64}$/.test(coupon))throw Error("Invalid coupon");
  const quote=await quoteCart(shop,lines);
  if(quote.fingerprint!==reviewed.fingerprint)throw Error("Price or stock changed. Review your order again.");
  if((await request(shop,"lovybee/v1/payment-status","GET")).value.available!==true)throw Error("Secure payments are currently unavailable");
  let result=await request(shop,"wc/store/v1/cart","GET");
  if(!validToken(result.token)||!Array.isArray(result.value.items)||result.value.items.length)throw Error("Unable to start a private checkout cart");
  for(const l of lines){
    result=await request(shop,"wc/store/v1/cart/add-item","POST",result.token,{id:shop.mapping[keyFor(l)].id,quantity:l.quantity});
  }
  result=await request(shop,"wc/store/v1/cart/update-customer","POST",result.token,{billing_address:a,shipping_address:shippingAddress(a)});
  if(coupon)result=await request(shop,"wc/store/v1/cart/apply-coupon","POST",result.token,{code:coupon});
  return parseCart(result.value,result.token,shop,lines,a,quote,coupon);
}
export async function selectDelivery(shop:WooSettings,lines:Line[],cart:CheckoutCart,rate:ShippingRate){
  if(!cart.rates.some(r=>r.id===rate.id&&r.packageId===rate.packageId))throw Error("Invalid delivery option");
  const result=await request(shop,"wc/store/v1/cart/select-shipping-rate","POST",cart.token,{package_id:rate.packageId,rate_id:rate.id});
  return parseCart(result.value,result.token,shop,lines,cart.address,cart.quote,cart.coupon);
}
export async function createOrder(shop:WooSettings,lines:Line[],cart:CheckoutCart,onSubmitting:()=>void):Promise<Order>{
  const latest=await quoteCart(shop,lines);
  if(latest.fingerprint!==cart.quote.fingerprint)throw Error("Price or stock changed. Recalculate total.");
  const fresh=await request(shop,"wc/store/v1/cart","GET",cart.token);
  const current=parseCart(fresh.value,fresh.token,shop,lines,cart.address,latest,cart.coupon);
  if(current.total!==cart.total||current.rates.find(r=>r.selected)?.id!==cart.rates.find(r=>r.selected)?.id)throw Error("Delivery or total changed. Recalculate total.");
  onSubmitting();
  const r=await request(shop,"wc/store/v1/checkout","POST",cart.token,{billing_address:cart.address,shipping_address:shippingAddress(cart.address),payment_method:"razorpay",expected_total:String(cart.total),create_account:false});
  const data=r.value;
  if(!id(data.order_id)||typeof data.order_key!=="string"||!/^wc_order_[a-zA-Z0-9]{8,80}$/.test(data.order_key)||data.customer_id!==0||
    data.payment_method!=="razorpay"||!["pending","on-hold"].includes(String(data.status)))throw Error("Checkout requires review. Do not retry a payment if already charged.");
  return {id:Number(data.order_id),key:data.order_key,amount:cart.total};
}
async function paymentRequest(shop:WooSettings,order:Order,action:string,extra:object={}){
  return (await request(shop,"lovybee/v1/payment","POST",undefined,{action,order_id:order.id,order_key:order.key,expected_total:order.amount,...extra})).value;
}
export async function preparePayment(shop:WooSettings,order:Order):Promise<CheckoutPayment>{
  const data=await paymentRequest(shop,order,"prepare");
  const key=data.key,providerOrder=data.provider_order;
  if(typeof key!=="string"||!/^rzp_(?:test|live)_[a-zA-Z0-9]{8,80}$/.test(key)||
    (shop.origin==="https://store.lovybee.com")!==key.startsWith("rzp_live_")||
    typeof providerOrder!=="string"||!/^order_[a-zA-Z0-9]{8,80}$/.test(providerOrder)||
    data.amount!==order.amount||data.currency!=="INR")throw Error("Could not confirm the order amount.");
  return {key,providerOrder,amount:order.amount};
}
export async function verifyPayment(shop:WooSettings,order:Order,result?:PaymentResult){
  const data=await paymentRequest(shop,order,result?"verify":"status",result?{payment_id:result.payment_id,provider_order:result.order_id,signature:result.signature}:{});
  if(data.status==="captured"&&data.amount===order.amount&&data.currency==="INR")return true;
  return false;
}
export const checkoutMoney=(paise:number)=>money({paise});
