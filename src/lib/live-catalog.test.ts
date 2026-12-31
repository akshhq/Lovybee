import test from "node:test";
import assert from "node:assert/strict";
import {liveConfig,normalizeCatalogue,loadCatalogue,plain} from "./live-catalog";
import {filterProducts,productHref} from "./catalog";
import {quoteCart} from "./woocommerce";

const origin="https://staging.example.test",config={origin,checkout:true};
const base={id:101,parent:0,sku:"LBGCPS5",slug:"ps5-controller-stand",type:"simple",name:"PS5 Controller Stand",is_password_protected:false,is_purchasable:true,is_in_stock:true,low_stock_remaining:7,prices:{price:"84900",currency_code:"INR",currency_minor_unit:2},images:[{src:origin+"/wp-content/uploads/stand.webp",alt:"Stand"}],categories:[{slug:"lifestyle",name:"Lifestyle"},{slug:"gaming-accessories",name:"Gaming"}],tags:[{slug:"play-station-5",name:"Play Station 5"},{slug:"gamepad-holder",name:"Gamepad holder"},{slug:"ps",name:"PS"}],short_description:"<p>Controller holder</p>"};
const lamp={...base,id:201,sku:"",slug:"spiral-lamp",type:"variable",name:"Spiral lamp",tags:[],short_description:"Spiral lamp",categories:[{slug:"lifestyle",name:"Lifestyle"},{slug:"lamps-lighting",name:"Lamps"}],variations:[{id:202,attributes:[{name:"Colour",value:"Blue"}]},{id:203,attributes:[{name:"Colour",value:"White"}]}]};
const blue={...base,parent:201,id:202,sku:"LAMP-BLUE",type:"variation",name:"Blue",slug:"spiral-lamp-blue",prices:{...base.prices,price:"49900"}};
const white={...blue,id:203,sku:"LAMP-WHITE",name:"White",slug:"spiral-lamp-white",is_in_stock:false};

test("stage settings disallow real domain / malformed URLs",()=>{
 assert.deepEqual(liveConfig("staging-read",origin),{origin,checkout:false});
 assert.equal(liveConfig("staging-checkout","https://store.lovybee.com"),null);
 assert.equal(liveConfig("staging-read",origin+"/secret"),null);
 assert.equal(liveConfig("staging-read","http://staging.example.test"),null);
});
test("cards use matching Woo sale prices and valid review aggregates only",()=>{
 const item={...base,on_sale:true,prices:{...base.prices,regular_price:"99900",sale_price:"84900"},average_rating:"4.50",review_count:7};
 const snapshot=normalizeCatalogue(config,[item],[],new Set());
 assert.deepEqual(snapshot.products[0].rating,{average:4.5,count:7});
 assert.equal(snapshot.offers["woo-101|"].regularPrice?.paise,99900);
 for(const stale of [{...item,on_sale:false,review_count:0},{...item,prices:{...item.prices,sale_price:"84000"},average_rating:"6.0"},base]){
   const data=normalizeCatalogue(config,[stale],[],new Set());
   assert.equal(data.products[0].rating,undefined);
   assert.equal(data.offers["woo-101|"].regularPrice,undefined);
 }
});
test("public catalogue maps exact live IDs, variants, money, stock and safe media",()=>{
 const data=normalizeCatalogue(config,[base,lamp],[blue,white],new Set([101]));
 assert.equal(data.products.length,2);
 assert.equal(data.products[0].wooId,101);
 assert.equal(productHref(data.products[0]),"/product/?id=101");
 assert.equal(data.offers["woo-101|"].price.paise,84900);
 assert.equal(data.offers["woo-201|202"].price.paise,49900);
 assert.equal(data.offers["woo-201|203"].available,false);
 assert.equal(data.shop.mapping["woo-201|202"].parentId,201);
 assert.equal(data.products[1].variants?.[0].id,"202");
 assert.equal(data.products[0].featured,true);
 assert.equal(data.products[0].shortDescription,"Controller holder");
});
test("search normalizes PS variants, punctuation and case without substring matching",()=>{
 const {products}=normalizeCatalogue(config,[base,lamp],[blue,white],new Set());
 for(const q of ["PS","PS5","PS 5","P S 5","Play Station","Play Station 5","PlayStation5","PLAYSTATION 5","LBGCPS5","gamepad holder","controller stand"])
  assert.deepEqual(filterProducts({query:q},products).map(p=>p.wooId),[101],q);
 assert.equal(filterProducts({query:"lips"},products).length,0);
});
test("unpublished/password-protected, miscategorized and foreign-image items do not appear",()=>{
 const wrong={...base,id:102,sku:"WRONG",images:[{src:"https://third-party.com/stand.webp",alt:""}]};
 const locked={...base,id:103,sku:"LOCKED",is_password_protected:true};
 const miscat={...base,id:104,sku:"MIS",categories:[]};
 assert.equal(normalizeCatalogue(config,[wrong,locked,miscat],[],new Set()).products.length,0);
 assert.equal(plain("<script>alert(1)</script><p>Safe &amp; sound</p>"),"Safe & sound");
});
test("unverified price, SKU collisions, unsupported variation do not enable purchase",()=>{
 const wrong={...base,id:102,prices:{...base.prices,currency_code:"USD"}};
 const d=normalizeCatalogue(config,[wrong],[],new Set());assert.equal(Object.keys(d.offers).length,0);
 const dup=normalizeCatalogue(config,[base,{...base,id:103}],[],new Set());assert.equal(Object.keys(dup.shop.mapping).length,0);
 const orphan=normalizeCatalogue(config,[lamp],[{...blue,parent:99}],new Set());assert.equal(orphan.products.length,0);
});
test("paginated Store API reads are anonymous and concurrent featured, then batched variations",async()=>{
 const calls:string[]=[];
 const fetcher:typeof fetch=async(input,init)=>{
  const url=new URL(String(input));calls.push(url.href);assert.equal(init?.credentials,"omit");assert.equal(init?.redirect,"error");
  const data=url.searchParams.get("type")==="variation"?[blue,white]:url.searchParams.get("featured")==="true"?[base]:[base,lamp];
  return new Response(JSON.stringify(data),{headers:{"Content-Type":"application/json"}});
 };
 const d=await loadCatalogue(config,new AbortController().signal,fetcher);
 assert.equal(d.products.length,2);assert.equal(calls.length,3);
 assert.ok(calls.every(u=>u.startsWith(origin+"/wp-json/wc/store/v1/products?")));
});
test("runtime checkout builds only from fresh SKU and exact numeric identity",async()=>{
 const snap=normalizeCatalogue(config,[base,lamp],[blue,white],new Set());
 const old=globalThis.fetch; const calls:string[]=[];
 try{
  globalThis.fetch=async(input)=>{const url=new URL(String(input));calls.push(url.href);let response=base as unknown;
    if(url.pathname.endsWith("/201"))response=lamp;
    if(url.searchParams.get("type")==="variation")response=[blue];
    return new Response(JSON.stringify(response),{headers:{"Content-Type":"application/json"}});
  };
  const q=await quoteCart(snap.shop,[{slug:"woo-101",option:"",quantity:2},{slug:"woo-201",option:"202",quantity:1}],true);
  assert.equal(q.subtotal.paise,219700);assert.equal(new URL(q.checkoutUrl!).searchParams.get("products"),"101:2,202:1");assert.equal(calls.length,3);
 }finally{globalThis.fetch=old;}
});

test("ambiguous SKU case and malformed replies cannot enable checkout",()=>{
 const duplicate=normalizeCatalogue(config,[base,{...base,id:105,sku:base.sku.toLowerCase()}],[],new Set());
 assert.equal(Object.keys(duplicate.shop.mapping).length,0);
 const hidden=normalizeCatalogue(config,[{...lamp,is_in_stock:false}],[blue,white],new Set());
 assert.equal(hidden.offers["woo-201|202"].available,false);
 assert.ok(Object.values(hidden.offers).every(offer=>!offer.available));
 const signed=normalizeCatalogue(config,[{...base,images:[{src:base.images[0].src+"?key=secret"}]}],[],new Set());
 assert.equal(signed.products.length,0);
});
test("variation SKUs are searchable independently of titles",()=>{
 const snap=normalizeCatalogue(config,[lamp],[blue,white],new Set());
 assert.equal(filterProducts({query:blue.sku},snap.products)[0].wooId,201);
});


import {parseShelves,selectShelves,selectHighlights} from "./shelves";
test("rankings use only published catalogue IDs in server order",()=>{
 const products=normalizeCatalogue(config,[base,lamp],[blue,white],new Set()).products;
 const result=selectShelves(products,parseShelves({best:[101,201],arrivals:[900,201,101]}));
 assert.deepEqual(result.arrivals.map(p=>p.wooId),[201,101]);
 assert.deepEqual(result.best.map(p=>p.wooId),[101,201]);
 assert.deepEqual(selectShelves(products,{best:[101,999],arrivals:[]}).best,[]);
 assert.deepEqual(parseShelves({best:[101,101],arrivals:["201"]}),{best:[],arrivals:[]});
});

test("one matching parent and category are required for WooCommerce products",()=>{
 const read=(...slugs:string[])=>normalizeCatalogue(config,[{...base,categories:slugs.map(slug=>({slug,name:slug}))}],[],new Set()).products;
 assert.equal(read("lifestyle","idols")[0].subcategory,"idols");
 assert.equal(read("skin-care-beauty","fragrances")[0].category,"skin-care-beauty");
 assert.equal(read("lifestyle","skin-care-beauty","idols").length,0);
 assert.equal(read("lifestyle","acne-patches").length,0);
 assert.equal(read("lifestyle","idols","skincare").length,0);
});

test("rankings are scoped before qualification and cannot mix in curated entries",()=>{
 const products=normalizeCatalogue(config,[base,lamp],[blue,white],new Set([101])).products;
 const beauty={...products[0],category:"skin-care-beauty" as const,subcategory:"korean-nails" as const,wooId:302,id:"woo-302"};
 const scope=[...products,beauty];
 const data={best:[302,201,101],arrivals:[]};
 const lifestyle=selectHighlights(scope,data,"lifestyle");
 assert.equal(lifestyle.ranked,true);
 assert.deepEqual(lifestyle.items.map(p=>p.wooId),[201,101]);
 assert.deepEqual(selectHighlights(scope,data,"skin-care-beauty"),{ranked:false,items:[beauty]});
 assert.equal(selectHighlights(scope,{...data,best:[302,999]},undefined).ranked,false);
 assert.deepEqual(selectHighlights(products,{best:[],arrivals:[101]}),{ranked:false,items:[]});
});

test("production is read-only and exact-origin only",()=>{
 assert.equal(liveConfig("production-read","https://store.lovybee.com")?.checkout,false);
 assert.equal(liveConfig("production-read","https://store.lovybee.com.invalid"),null);
 assert.equal(liveConfig("production-checkout","https://store.lovybee.com"),null);
 assert.equal(liveConfig("production-handoff","https://store.lovybee.com"),null);
 assert.equal(liveConfig("production-handoff","https://store.lovybee.com.invalid",true),null);
 assert.equal(liveConfig("production-handoff","https://store.lovybee.com",true)?.checkout,true);
});
test("malformed, oversized, empty, repeated and aborted reads fail closed",async()=>{
 for(const body of ["null","[]","{}",JSON.stringify([base,base])," ".repeat(4194305)]){
   await assert.rejects(loadCatalogue(config,new AbortController().signal,async()=>new Response(body)));
 }
 await assert.rejects(loadCatalogue(config,AbortSignal.abort(),async(_,init)=>{
    init!.signal!.throwIfAborted();return Response.json([base]);
 }));
 assert.throws(()=>normalizeCatalogue(config,[lamp],[blue,blue],new Set()));
});
test("second page is read and a repeated boundary item is rejected",async()=>{
 const first=Array.from({length:50},(_,i)=>({...base,id:i+1,sku:"SKU"+i,slug:"item-"+i}));
 const pages=(last:typeof base):typeof fetch=>async url=>{
   const query=new URL(String(url)).searchParams;
   return Response.json(query.has("featured")?[]:query.get("page")==="1"?first:[last]);
 };
 assert.equal((await loadCatalogue(config,new AbortController().signal,pages(base))).products.length,51);
 await assert.rejects(loadCatalogue(config,new AbortController().signal,pages(first[49])));
});

import { currentDetail } from "./live-catalog";
import { buildProductJsonLd } from "./seo";

test("fresh production identity allows only the matched available variant offer",async()=>{
  const origin="https://store.lovybee.com";
  const settings={origin,checkout:true};
  const parent={...lamp,images:[{src:origin+"/wp-content/uploads/lamp.webp"}]};
  const product=normalizeCatalogue(settings,[parent],[blue,white],new Set()).products[0];
  const detail=await currentDetail(settings,product,new AbortController().signal,async (url,init)=>{
    assert.equal(init?.cache,"no-store");
    assert.equal(init?.credentials,"omit");
    return Response.json(String(url).includes("type=variation")?[blue,white]:[parent]);
  });
  assert.ok(detail);
  const text=JSON.stringify(buildProductJsonLd(product,detail));
  assert.match(text,/ProductGroup/);
  assert.match(text,/"color":"Blue"/);
  assert.match(text,/"price":"499.00"/);
  assert.equal(text.match(/"@type":"Offer"/g)?.length,1);
  assert.doesNotMatch(JSON.stringify(buildProductJsonLd(product)),/"offers"/);
  detail.shop.mapping["woo-201|202"].sku="changed";
  assert.doesNotMatch(JSON.stringify(buildProductJsonLd(product,detail)),/"offers"/);
});
test("removed products and read errors differ from temporary unavailability",async()=>{
  const item=normalizeCatalogue(config,[base],[],new Set()).products[0];
  const check=(body:unknown)=>currentDetail(config,item,new AbortController().signal,async()=>Response.json(body));
  assert.equal(await check([]),null);
  assert.equal(await check([{...base,sku:"DIFFERENT"}]),null);
  await assert.rejects(check({}));
  const data=await check([{...base,is_in_stock:false}]);
  assert.ok(data);
  assert.equal(data.offers["woo-101|"].available,false);
  assert.doesNotMatch(JSON.stringify(buildProductJsonLd(item,data)),/"offers"/);
});
