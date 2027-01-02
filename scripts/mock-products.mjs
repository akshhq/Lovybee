// Explicitly opt-in local-only fixture API and viewer; never imported by the storefront.
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";
export const categories = Object.freeze({
  beauty: ["Skin Care & Beauty","Beauty"],
  "skin-care":["Skin Care & Beauty","Skincare"],
  fragrances:["Skin Care & Beauty","Fragrances"],
  "home-decoration":["Lifestyle","Home décor"],
});
export function normalizeProducts(data, category) {
  if(!Object.hasOwn(categories,category)||!data||!Array.isArray(data.products)||data.products.length>24)throw Error("Invalid mock catalogue");
  const seen=new Set();
  return data.products.flatMap(item=>{
    if(!item||item.category!==category||!Number.isSafeInteger(item.id)||item.id<=0||seen.has(item.id)||
      typeof item.title!=="string"||!item.title.trim()||item.title.length>180||
      typeof item.price!=="number"||!Number.isFinite(item.price)||item.price<0||
      !Number.isSafeInteger(item.stock)||item.stock<0)return [];
    seen.add(item.id);
    return [{
      id:"mock-"+category+"-"+item.id, name:item.title, collection:categories[category][0],
      category:categories[category][1], samplePrice:item.price, sampleStock:item.stock,
      // Never imply these are approved product claims, prices, reviews or stock.
      mock:true, purchasable:false,
    }];
  });
}
export async function loadProducts(fetcher=fetch) {
  const batches=await Promise.all(Object.keys(categories).map(async category=>{
    const response=await fetcher("https://dummyjson.com/products/category/"+category+
      "?limit=24&select=id,title,category,price,stock",{credentials:"omit",redirect:"error",signal:AbortSignal.timeout(8000)});
    if(!response.ok || Number(response.headers.get("content-length"))>131072)throw Error("DummyJSON unavailable");
    const body=await response.text();if(body.length>131072)throw Error("Oversized mock response");
    return normalizeProducts(JSON.parse(body),category);
  }));
  return batches.flat();
}
const html=String.raw`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>LovyBee local mock catalogue</title><style>body{font:16px system-ui,sans-serif;background:#fff5ec;color:#281526;padding:1rem;max-width:75rem;margin:auto}#grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:1rem}article{border:1px solid #edc4b4;border-radius:1rem;padding:1rem;background:#fff}article span{display:block;color:#7c2638}button,select{font:inherit;padding:.6rem}button{margin-left:.5rem}h2{font-size:1.1rem}</style></head><body><h1>Local mock catalogue</h1><p>Development only. DummyJSON sample items, not offered for sale. No real catalogue, inventory or payment changes.</p><label>Collection <select id="collection"><option value="">All</option><option>Skin Care &amp; Beauty</option><option>Lifestyle</option></select></label><button id="reload">Reload data</button><p role="status" id="status"></p><div id="grid"></div><script>const grid=document.querySelector("#grid"),status=document.querySelector("#status"),filter=document.querySelector("#collection");let rows=[];function render(){grid.replaceChildren();for(const row of rows.filter(r=>!filter.value||r.collection===filter.value)){const card=document.createElement("article");for(const [tag,value] of [["span",row.collection+" / "+row.category],["h2",row.name],["p","Sample price value: "+row.samplePrice],["p","Sample stock: "+row.sampleStock]]){const node=document.createElement(tag);node.textContent=value;card.append(node);}grid.append(card)}status.textContent=grid.children.length+" sample items"}async function reload(){status.textContent="Loading sample items…";try{const response=await fetch("/api/mock-products");if(!response.ok)throw Error();const data=await response.json();rows=data.products;render()}catch{rows=[];grid.replaceChildren();status.textContent="Mock API unavailable. Retry when connected."}}filter.onchange=render;document.querySelector("#reload").onclick=reload;reload();</script></body></html>`;
export function startMockServer(port=3199,loader=loadProducts) {
  return createServer(async(req,res)=>{
    const headers={"Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow","X-Content-Type-Options":"nosniff",
      "Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'"};
    if(req.method!=="GET"){res.writeHead(405,headers).end();return;}
    if(req.url==="/"){res.writeHead(200,{...headers,"Content-Type":"text/html; charset=utf-8"}).end(html);return;}
    if(req.url==="/api/mock-products"){
      try { const products=await loader();res.writeHead(200,{...headers,"Content-Type":"application/json"}).end(JSON.stringify({mock:true,products}));}
      catch {res.writeHead(503,{...headers,"Content-Type":"application/json"}).end(JSON.stringify({mock:true,error:"DummyJSON unavailable"}));}
      return;
    }
    res.writeHead(404,headers).end();
  }).listen(port,"127.0.0.1");
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  startMockServer().on("listening",()=>console.log("Local mock catalogue: http://127.0.0.1:3199/"));
}
