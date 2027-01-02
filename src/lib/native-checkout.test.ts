import assert from "node:assert/strict";
import test from "node:test";
import {getVisibleProducts} from "./catalog";
import {prepareCheckout,createOrder,preparePayment,verifyPayment,validateAddress,type Address} from "./native-checkout";
import {quoteCart,keyFor,type WooSettings,type Line} from "./woocommerce";
const product=getVisibleProducts().find(p=>p.id==="lamp-blue")!;
const simple={...product,variants:undefined};
const line:Line={slug:simple.slug,option:"",quantity:1};
const shop:WooSettings={origin:"https://staging.lovybee.com",products:{[simple.slug]:simple},mapping:{[keyFor(line)]:{id:201,parentId:201,sku:"SYNTHETIC-1"}}};
const address:Address={first_name:"Synthetic",last_name:"Visitor",email:"visitor@example.test",phone:"9876543210",address_1:"Fixture Street",address_2:"",city:"New Delhi",state:"DL",postcode:"110001",country:"IN"};
const token="synthetic.cart.token.0123456789";
const order={id:14,key:"wc_order_Synthetic123",amount:55000};
const price={id:201,parent:0,sku:"SYNTHETIC-1",slug:simple.slug,type:"simple",is_password_protected:false,is_purchasable:true,is_in_stock:true,prices:{price:"50000",currency_code:"INR",currency_minor_unit:2}};
function cartBody(items:object[]=[],total=55000){
  return {items,needs_shipping:true,totals:{total_price:String(total),total_shipping:"5000",total_tax:"0",total_discount:"0",currency_code:"INR",currency_minor_unit:2},shipping_rates:[{package_id:0,shipping_rates:[{rate_id:"flat_rate:1",name:"Standard",price:"5000",currency_code:"INR",currency_minor_unit:2,selected:true}]}]};
}
test("reject invalid delivery details locally",()=>{
  assert.deepEqual(validateAddress(address),address);
  for(const patch of [{phone:"123456"},{postcode:"000000"},{email:"invalid"},{country:"US"},{state:""}, {address_1:""}]){
    assert.throws(()=>validateAddress({...address,...patch} as Address));
  }
});
test("native guest cart uses Cart-Token only, exact mapped item and server payable total",async t=>{
  let items:object[]=[],calls=0,mismatch=false;
  t.mock.method(globalThis,"fetch",async (input:string,options:RequestInit)=>{
    calls++;assert.equal(options.credentials,"omit");assert.equal(options.redirect,"error");
    const u=new URL(input);assert.equal(u.origin,shop.origin);
    const path=u.pathname,headers=new Headers(options.headers);
    if(path.endsWith("/products/201"))return Response.json(price);
    if(path.endsWith("/payment-status"))return Response.json({available:true});
    if(path.endsWith("/add-item")) {
      assert.equal(headers.get("cart-token"),token);
      const body=JSON.parse(String(options.body));assert.deepEqual(body,{id:201,quantity:1});
      items=[{id:201,quantity:1}];
    }
    if(path.endsWith("/checkout")){
      const body=JSON.parse(String(options.body));assert.equal(body.expected_total,"55000");assert.equal(body.payment_method,"razorpay");
      return Response.json({order_id:14,order_key:order.key,customer_id:0,payment_method:"razorpay",status:"pending"});
    }
    const returnedItems=mismatch&&items.length?[{id:999,quantity:1}]:items;
    return Response.json(cartBody(returnedItems),{headers:{"Cart-Token":token}});
  });
  const q=await quoteCart(shop,[line]);
  const cart=await prepareCheckout(shop,[line],q,address,"");
  assert.equal(cart.total,55000);assert.equal(cart.quote.subtotal.paise,50000);
  let sent=0;
  assert.deepEqual(await createOrder(shop,[line],cart,()=>sent++),order);assert.equal(sent,1);
  mismatch=true;await assert.rejects(createOrder(shop,[line],cart,()=>sent++));assert.equal(sent,1);
  const before=calls;await assert.rejects(prepareCheckout({...shop,origin:"https://store.lovybee.com.invalid"},[line],q,address,""));assert.equal(calls,before);
});
test("native payment refuses wrong amount and mode and confirms only captured",async t=>{
  let result:Record<string,unknown>={key:"rzp_"+"test_"+"Synthetic123",provider_order:"order_Synthetic123",amount:55000,currency:"INR"};
  t.mock.method(globalThis,"fetch",async(input:string,options:RequestInit)=>{
    assert.equal(new URL(input).origin,shop.origin);assert.equal(options.credentials,"omit");
    const body=JSON.parse(String(options.body));
    assert.equal(body.order_id,14);assert.equal(body.order_key,order.key);assert.equal(body.expected_total,55000);
    return Response.json(result);
  });
  assert.equal((await preparePayment(shop,order)).amount,55000);
  result={...result,amount:54999};await assert.rejects(preparePayment(shop,order));
  result={...result,amount:55000,key:"rzp_"+"live_"+"Synthetic123"};await assert.rejects(preparePayment(shop,order));
  for(const bad of [{status:"pending",amount:55000,currency:"INR"},{status:"captured",amount:1,currency:"INR"},{status:"captured",amount:55000,currency:"USD"}]){
    result=bad;assert.equal(await verifyPayment(shop,order),false);
  }
  result={status:"captured",amount:55000,currency:"INR"};assert.equal(await verifyPayment(shop,order),true);
});
