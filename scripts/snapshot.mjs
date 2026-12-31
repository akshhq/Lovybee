import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import ts from "typescript";

// Execute the same normalizer used by the browser, in this build process only.
const require=createRequire(import.meta.url);
const previous=require.extensions[".ts"];
require.extensions[".ts"]=(module,file)=>module._compile(ts.transpileModule(readFileSync(file,"utf8"),{
  compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}
}).outputText,file);
const {products}=require("../src/data/products.ts");
const {categoryConfigs}=require("../src/config/categories.ts");
const {loadCatalogue}=require("../src/lib/live-catalog.ts");
if(previous)require.extensions[".ts"]=previous;
else delete require.extensions[".ts"];

export function validate(rows){
  if(!rows.length)throw Error("Empty export");
  const slugs=new Set(),ids=new Set(),skus=new Set();
  for(const p of rows){
    if(!p.visible||!p.name?.trim()||!p.id||!p.shortDescription||!p.images.length||
       !/^[a-z0-9][a-z0-9-]{0,159}$/.test(p.slug)||slugs.has(p.slug)||ids.has(p.id)||
       !categoryConfigs[p.category]?.subcategories.some(s=>s.slug===p.subcategory))throw Error("Invalid or duplicate product");
    slugs.add(p.slug);ids.add(p.id);
    if(p.sku){
      if(skus.has(p.sku.toLowerCase())||/^(lbhs1|lbgnsh)$/i.test(p.sku))throw Error("SKU blocked or duplicated");
      skus.add(p.sku.toLowerCase());
    }
    if(p.listedPrice!==undefined&&(!Number.isSafeInteger(p.listedPrice*100)||p.listedPrice<=0))throw Error("Invalid INR price");
    if(!p.wooId)for(const img of [...p.images,p.featuredImage,{src:p.thumbnail??p.featuredImage.src}]){
      if(!img.src.startsWith("/images/")||img.src.includes("..")||!existsSync("public"+img.src))throw Error("Missing local media");
    }
  }
  return createHash("sha256").update(JSON.stringify(rows)).digest("hex");
}

export async function snapshot(origin){
  const local=products.filter(p=>p.visible);
  validate(local);
  if(!origin)return local;
  if(!["https://store.lovybee.com","https://staging.lovybee.com"].includes(origin))throw Error("Unapproved snapshot origin");
  return canonicalRows(await loadCatalogue({origin,checkout:false},AbortSignal.timeout(30000)),local);
}

export function canonicalRows({products:rows,shop},local=products.filter(p=>p.visible)){
  return rows.map(p=>{
    const match=local.find(row=>row.sku&&row.sku===p.sku);
    for(const v of p.variants??[{id:""}]){
      if(!shop.mapping[p.slug+"|"+v.id])throw Error("Missing verified offer mapping");
    }
    return {...p,slug:match?.slug??p.wooSlug};
  });
}
export function readMerchantCatalogue(){
  return loadCatalogue({origin:"https://store.lovybee.com",checkout:false},AbortSignal.timeout(30000));
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const origin=process.argv.includes("--woo")?process.env.NEXT_PUBLIC_WOO_CATALOG_ORIGIN:undefined;
  if(process.argv.includes("--woo")&&!origin)throw Error("Missing Woo origin");
  const rows=await snapshot(origin);
  const digest=validate(rows);
  console.log(rows.length,"published candidates",rows.filter(p=>p.listedPrice!==undefined).length,"local prices");
  for(const p of rows)console.log(p.slug,p.wooId??p.id,p.sku??"SKU pending");
  console.log("Snapshot SHA-256",digest);
}
