// Owner-run offline export only. No Merchant credentials, HTTP route or uploader.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { canonicalRows, readMerchantCatalogue, validate } from "./snapshot.mjs";

const site = "https://lovybee.com";
const store = "https://store.lovybee.com";
const fields = new Map([["color","color"],["colour","color"],["size","size"],["material","material"],["pattern","pattern"]]);
const xml = s => String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;")
  .replaceAll('"',"&quot;").replaceAll("'","&apos;");
function validGtin(s) {
  if (typeof s !== "string" || !/^(?:\d{8}|\d{12,14})$/.test(s) || /^0+$/.test(s)) return false;
  return [...s].reverse().reduce((n,d,i) => n + Number(d)*(i%2 ? 3 : 1),0)%10 === 0;
}
export function requireApproval(env, release) {
  if (release.mode !== "production" || !release.indexing || !release.handoff ||
      !release.digest || release.digest !== env.LB_APPROVED_DIGEST ||
      env.NEXT_PUBLIC_WOO_CATALOG_MODE !== "production-handoff" ||
      env.NEXT_PUBLIC_WOO_CATALOG_ORIGIN !== store || env.NEXT_PUBLIC_SITE_URL !== site ||
      !["RELEASE","HANDOFF","INDEX","MERCHANT","KYC","POLICIES","CHECKOUT_TEST"].every(k=>env["LB_"+k+"_APPROVED"]==="yes") ||
      env.LB_DOMAIN_VALIDATED !== "yes") throw Error("Merchant export closed");
}

export function merchantItems(data, approved) {
  if (data.shop.origin !== store || !Array.isArray(approved) || !approved.length) throw Error("Need approved Woo rows");
  const rows = canonicalRows(data);
  validate(rows);
  const items = [], ids = new Set(), combinations = new Set();
  for (const a of approved) {
    const p = rows.find(r=>r.wooId===a.parentId);
    const v = p?.variants?.find(v=>v.id===String(a.id));
    if (!p || (p.variants?.length ? !v : a.id!==a.parentId) || a.sku!==(v ? v.sku : p.sku) ||
        !a.sku || a.sku.length>50 || ids.has(a.sku.toLowerCase()) || a.condition!=="new")
      throw Error("Unapproved identity, condition or duplicate");
    ids.add(a.sku.toLowerCase());
    const key = "woo-"+p.wooId+"|"+(v?.id??"");
    const m = data.shop.mapping[key], o = data.offers[key];
    if (m?.id!==a.id || m.parentId!==a.parentId || m.sku!==a.sku || o?.id!==m.id ||
        !Number.isSafeInteger(o.price.paise)) throw Error("Offer identity changed");
    if (!o.available || o.price.paise<=0 || o.max<1) continue;
    const img = p.images[v?.imageIndex ?? 0];
    if (!img || img.artwork || !img.src.startsWith(store+"/wp-content/uploads/")) throw Error("Need approved image");
    const item = {
      id:a.sku, title:p.name+(v?" — "+v.name:""), description:p.shortDescription,
      link:site+"/products/"+p.slug+"/"+(v?"?variant="+v.id:""), image_link:img.src,
      price:(o.price.paise/100).toFixed(2)+" INR", availability:"in_stock", condition:a.condition, brand:"LovyBee",
    };
    if (item.title.length>150 || /\p{Cc}/u.test(item.title+item.description)) throw Error("Review product text");
    if (a.gtin!==undefined) {
      if (!validGtin(a.gtin)) throw Error("Check manufacturer GTIN");
      item.gtin=a.gtin;
    }
    if (a.mpn!==undefined) {
      if (typeof a.mpn!=="string" || !a.mpn.trim() || a.mpn.length>70 || /\p{Cc}/u.test(a.mpn)) throw Error("Check MPN");
      item.mpn=a.mpn;
    }
    if (!item.gtin && !item.mpn) {
      if (a.noIdentifiersAssigned!==true) throw Error("Identifier review required");
      item.identifier_exists="no";
    } else if (a.noIdentifiersAssigned) throw Error("Conflicting identifiers");
    if (v) {
      item.item_group_id="woo-"+p.wooId;
      const axes={};
      for (const {name,value} of v.attributes??[]) {
        const field=fields.get(name.toLowerCase().replace(/^pa_/,""));
        if (!field || !value || axes[field] || /\p{Cc}/u.test(value)) throw Error("Review variant attributes");
        axes[field]=value;
      }
      const signature=JSON.stringify([p.wooId,Object.entries(axes).sort()]);
      if (!Object.keys(axes).length || combinations.has(signature)) throw Error("Ambiguous variation");
      combinations.add(signature);
      Object.assign(item,axes);
    }
    items.push(item);
  }
  if (!items.length) throw Error("No purchasable approved items. Withdraw stale listings.");
  return items;
}

export function feedXml(items) {
  return ['<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel>',
    '<title>LovyBee</title><link>'+site+'/</link><description>LovyBee India</description>',
    ...items.map(item=>"<item>"+Object.entries(item).map(([key,val]) =>
      "<g:"+key+">"+xml(val)+"</g:"+key+">").join("")+"</item>"),
    "</channel></rss>"].join("\n");
}

async function checkLanding(item) {
  const options={redirect:"error",credentials:"omit",cache:"no-store",signal:AbortSignal.timeout(12000)};
  const url = new URL(item.link);
  const r = await fetch(url,options);
  const html = await r.text();
  const graphs = [...html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)]
    .flatMap(match=>JSON.parse(match[1])["@graph"]??[]);
  const product = graphs.flatMap(n=>n.hasVariant??[n]).find(n=>n["@type"]==="Product" && n.sku===item.id);
  if ((!url.search && (/noindex/i.test(r.headers.get("x-robots-tag")??"") ||
       /<meta name="robots" content="[^"]*noindex/i.test(html))) ||
      r.status!==200 || product?.offers?.url!==item.link || product.offers.availability!=="https://schema.org/InStock" ||
      product.offers.price+" "+product.offers.priceCurrency!==item.price ||
      !html.includes('rel="canonical" href="'+site+url.pathname+'"') ||
      ![product.image].flat().some(img=>(img.url??img)===item.image_link)) throw Error("Landing page differs from feed");
  const image=await fetch(item.image_link,{...options,method:"HEAD"});
  if (image.status!==200 || /noindex|noimageindex/i.test(image.headers.get("x-robots-tag")??"") || !image.headers.get("content-type")?.startsWith("image/")) throw Error("Unavailable image");
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const release=JSON.parse(readFileSync(".next/lovybee-release.json","utf8"));
  requireApproval(process.env,release);
  const approved=JSON.parse(readFileSync("private/merchant-approved.json","utf8"));
  const data=await readMerchantCatalogue();
  if (validate(canonicalRows(data))!==release.digest) throw Error("Review changed discovery snapshot");
  const items=merchantItems(data,approved);
  for(const item of items) await checkLanding(item);
  const latest=await readMerchantCatalogue();
  if(validate(canonicalRows(latest))!==release.digest || feedXml(merchantItems(latest,approved))!==feedXml(items))
    throw Error("Woo changed during verification. Recheck.");
  writeFileSync("private/merchant-"+Date.now()+".xml",feedXml(items),{mode:0o600,flag:"wx"});
  console.log(items.length,"items verified for private review only");
}
