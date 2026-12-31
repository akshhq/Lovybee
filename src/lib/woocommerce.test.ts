import assert from "node:assert/strict";
import test from "node:test";
import { getVisibleProducts } from "./catalog";
import { readStoreJson, testStore, quoteCart, readOffer, keyFor, validQuantity, money } from "./woocommerce";
const product={...getVisibleProducts().find(p=>p.id==="lamp-blue")!,variants:[
 {id:"spiral-blue",name:"Blue"},{id:"spiral-white",name:"White"}
]};
const fixtures={[product.slug]:product};
const blue={slug:product.slug,option:"spiral-blue"};
const white={slug:product.slug,option:"spiral-white"};
const origin="https://staging.example.test";
const mapping={
 [keyFor(blue)]:{id:102,parentId:100,sku:"SPIRAL-BLUE"},
 [keyFor(white)]:{id:103,parentId:100,sku:"SPIRAL-WHITE"},
};
const config=testStore("test-checkout-link",origin,JSON.stringify(mapping),fixtures)!;
const parent={id:100,is_purchasable:true,is_in_stock:true,slug:product.slug,type:"variable",is_password_protected:false,variations:[{id:102,attributes:[{name:"Colour",value:"Blue"}]},{id:103,attributes:[{name:"Colour",value:"White"}]}]};
const variant=(id:number,sku:string)=>({
 id,sku,parent:100,type:"variation",is_password_protected:false,is_purchasable:true,is_in_stock:true,
 low_stock_remaining:5,prices:{price:"40000",currency_code:"INR",currency_minor_unit:2},
 _links:{up:[{href:origin+"/wp-json/wc/store/v1/products/100"}]}
});
test("test configuration refuses production, ambiguous mapping, credentials and bad local variants",()=>{
 assert.ok(config);
 for(const mode of ["live","test",""])assert.equal(testStore(mode,origin,JSON.stringify(mapping),fixtures),null);
 for(const bad of ["https://store.lovybee.com","http://staging.example.test",origin+"/path","https://user@staging.example.test","https://staging.example.test:8443"])assert.equal(testStore("test-checkout-link",bad,JSON.stringify(mapping),fixtures),null);
 assert.equal(testStore("test-checkout-link",origin,JSON.stringify({...mapping,["unknown|"]:{id:1,parentId:1,sku:"x"}}),fixtures),null);
 assert.equal(testStore("test-checkout-link",origin,JSON.stringify({...mapping,[keyFor(white)]:mapping[keyFor(blue)]}),fixtures),null);
 for(const n of [0,-1,1.5,100,Infinity])assert.equal(validQuantity(n),false);
});
test("tokenless read and multi-line hosted checkout send only verified IDs and quantities",async t=>{
 const mock=t.mock.method(globalThis,"fetch",async (url:string,init:RequestInit)=>{
  assert.equal(init.method,"GET");assert.equal(init.credentials,"omit");assert.equal(init.redirect,"error");assert.equal(init.body,undefined);
  const u=new URL(url);assert.equal(u.origin,origin);
  if(u.pathname.endsWith("/products/100"))return Response.json(parent);
  assert.equal(u.searchParams.get("type"),"variation");
  assert.equal(u.searchParams.get("parent"),"100");
  const id=Number(u.searchParams.get("include"));return Response.json([variant(id,id===102?"SPIRAL-BLUE":"SPIRAL-WHITE")]);
 });
 const q=await quoteCart(config,[{...blue,quantity:2},{...white,quantity:1}],true);
 assert.equal(q.subtotal.paise,120000);
 const u=new URL(q.checkoutUrl!);assert.equal(u.origin,origin);assert.equal(u.pathname,"/checkout-link/");assert.equal(u.searchParams.get("products"),"102:2,103:1");
 assert.deepEqual([...u.searchParams.keys()],["products"]);
 assert.equal(mock.mock.callCount(),4);
 assert.throws(()=>money({paise:-1}));
});
test("optional coupons are sent only to hosted checkout and never reduce the local quote",async t=>{
 const mock=t.mock.method(globalThis,"fetch",async(url:string)=>Response.json(url.endsWith("/products/100")?parent:[variant(102,"SPIRAL-BLUE")]));
 const items=[{...blue,quantity:1}];
 for(const code of ["1&products=123","invalid code","x".repeat(65)])await assert.rejects(quoteCart(config,items,true,code));
 assert.equal(mock.mock.callCount(),0);
 const q=await quoteCart(config,items,true,"TEST-10");
 assert.deepEqual(Object.fromEntries(new URL(q.checkoutUrl!).searchParams),{products:"102:1",coupon:"TEST-10"});
 assert.equal(q.subtotal.paise,40000);
});
test("reject stock, price, parent and identity mismatches; reject bad quantity before making requests",async t=>{
 let item=variant(102,"SPIRAL-BLUE"), parentData=parent;
 const mock=t.mock.method(globalThis,"fetch",async(url:string)=>Response.json(url.endsWith("/products/100")?parentData:[item]));
 for(const q of [0,100,1.5])await assert.rejects(quoteCart(config,[{...blue,quantity:q}],true));
 await assert.rejects(quoteCart(config,[{...blue,quantity:1},{...blue,quantity:1}]));
 assert.equal(mock.mock.callCount(),0);
 for(const patch of [
  {sku:"WRONG"},{id:900},{is_password_protected:true},{prices:{price:"399.99",currency_code:"INR",currency_minor_unit:2}},
  {prices:{price:"1000",currency_code:"USD",currency_minor_unit:2}},
  {parent:900}
 ]){
   item={...variant(102,"SPIRAL-BLUE"),...patch};
   await assert.rejects(readOffer(config,blue));
 }
 item={...variant(102,"SPIRAL-BLUE"),is_in_stock:false};
 assert.equal((await readOffer(config,blue))?.available,false);
 await assert.rejects(quoteCart(config,[{...blue,quantity:1}],true));
 item=variant(102,"SPIRAL-BLUE");await assert.rejects(quoteCart(config,[{...blue,quantity:6}],true));
 parentData={...parent,slug:"different"};await assert.rejects(readOffer(config,blue));
 parentData={...parent,variations:[{id:102,attributes:[{name:"Colour",value:"Wrong"}]}]};await assert.rejects(readOffer(config,blue));
});

test("reject malformed, oversized, redirected or non-JSON product responses",async()=>{
  for(const response of [new Response("{}"),Response.redirect(origin),Response.json({}, {status:503}),
    new Response("{",{headers:{"Content-Type":"application/json"}}),Response.json({too:"large"})]){
    await assert.rejects(readStoreJson(response,8));
  }
});
test("block unknown checkout domains and duplicate Woo identities before network access",async()=>{
  const lines=[{...blue,quantity:1},{...white,quantity:1}];
  await assert.rejects(quoteCart({...config,origin:"https://store.lovybee.com.invalid"},lines,true),/origin/);
  await assert.rejects(quoteCart({...config,mapping:{...mapping,[keyFor(white)]:mapping[keyFor(blue)]}},lines,true),/Ambiguous/);
});
