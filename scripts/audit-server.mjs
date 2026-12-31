// Probe the actual server, including dynamic responses. No deployable HTML export.
import { spawn, execFileSync } from "node:child_process";
import { get as httpGet } from "node:http";
import { createServer } from "node:net";
import { once } from "node:events";
import { mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import assert from "node:assert/strict";

import { indexing, snapshot } from "./audit-mode.mjs";

if (process.env.npm_lifecycle_event === "postbuild")
  assert.equal(indexing, process.env.LB_INDEX_APPROVED === "1", "Index approval differs from compiled build");
const root = ".next/lovybee-http";
const socket = createServer();
socket.listen(0,"127.0.0.1");
await once(socket,"listening");
const { port } = socket.address();
socket.close();
await once(socket,"close");
const base = "http://127.0.0.1:"+port;
const child = spawn(process.execPath, ["node_modules/next/dist/bin/next","start","--hostname","127.0.0.1"],{
  stdio:"inherit",env:{...process.env,PORT:String(port),NODE_ENV:"production",NEXT_TELEMETRY_DISABLED:"1"}
});
const exited = once(child,"exit");
const get = path=>fetch(base+path,{redirect:"manual",signal:AbortSignal.timeout(12000)});
try {
  let healthy=false;
  for(let i=0;i<120 && child.exitCode===null;i++){
    try {
      const r=await get("/api/health/");
      if(r.ok && (await r.json()).status==="ok"){
        assert.match(r.headers.get("cache-control")||"",/no-store/);
        healthy=true;break;
      }
    } catch { /* waiting for bind */ }
    await delay(250);
  }
  assert(healthy,"Next.js readiness failed");
  const manifest=JSON.parse(readFileSync(".next/prerender-manifest.json","utf8"));
  const products=Object.keys(manifest.routes).filter(p=>p.startsWith("/products/"));
  const categories=Object.keys(manifest.routes).filter(p=>p.startsWith("/category/"));
  if(snapshot){
    const expected=JSON.parse(snapshot).map(p=>"/products/"+p.slug);
    for(const path of expected)if(!products.includes(path))products.push(path);
  }
  assert(products.length && categories.length,"Missing catalogue routes");
  const privatePaths=["account","account/profile","wishlist","checkout","cart","product"];
  const pages=["","shop","about","contact","lifestyle","lifestyle/collection","skin-care-beauty",
    "skin-care-beauty/collection","privacy-policy","terms","shipping-returns",...privatePaths,
    ...[...products,...categories].map(p=>p.slice(1).replace(/\/$/,""))];
  const files=["robots.txt","sitemap.xml","llms.txt","llms-full.txt"];
  rmSync(root,{force:true,recursive:true});
  for(const name of [...pages,...files,"404.html"]){
    const path=name===""?"/":files.includes(name)?"/"+name:name==="404.html"?"/nonexistent-test-route/":"/"+name+"/";
    const r=await get(path);
    assert.equal(r.status,name==="404.html"?404:200,path);
    assert.equal(r.headers.get("x-frame-options"),"DENY");
    assert(!r.headers.has("x-powered-by"));
    if(privatePaths.includes(name)){
      assert.match(r.headers.get("cache-control")||"",/private.*no-store/,path);
    }
    if(!indexing||privatePaths.includes(name)||["privacy-policy","shipping-returns","terms"].includes(name))
      assert.match(r.headers.get("x-robots-tag")||"",/noindex/,path);
    if(indexing && pages.includes(name) &&
       !privatePaths.includes(name) && !["privacy-policy","shipping-returns","terms"].includes(name))
      assert.doesNotMatch(r.headers.get("x-robots-tag")||"",/noindex/,path);
    const data=await r.text();
    if(name==="robots.txt" && indexing){
      assert.match(data,/^Allow: \/\s*$/m);
      assert.doesNotMatch(data,/^Disallow: \/\s*$/m);
    }
    if(name==="robots.txt"&&!indexing)assert.match(data,/Disallow: \/\s/);
    const file=join(root,name,pages.includes(name)?"index.html":"");
    mkdirSync(dirname(file),{recursive:true});
    writeFileSync(file,data);
  }
  for(const path of ["/shop/?q=lamp","/shop/?sort=name-asc","/lifestyle/collection/?subcategory=idols",products[0]+"/?variant=2"]){
    const r=await get(path);
    assert.equal(r.status,200,path);
    assert.match(r.headers.get("x-robots-tag")||"",/noindex/,path);
    assert.ok((await r.text()).includes('rel="canonical" href="https://lovybee.com'+path.split("?")[0]+'"'),path);
  }
  for(const path of ["/products/missing-item/","/category/missing-category/"]){
    assert.equal((await get(path)).status,404,path);
  }
  for(const path of ["/","/shop/?q=lamp","/robots.txt"]){
    const [response]=await once(httpGet(base+path,{headers:{Host:"www.lovybee.com"}}),"response");
    response.resume();
    assert.equal(response.statusCode,308);
    assert.equal(response.headers.location,"https://lovybee.com"+path);
  }
  for(const [old,target] of [
    ["/3d-creations/","/lifestyle/"],["/3d-creations/collection/","/lifestyle/collection/"],
    ["/beauty-lifestyle/","/skin-care-beauty/"],["/beauty-lifestyle/collection/","/skin-care-beauty/collection/"],
    ["/beauty-lifestyle/collection/?subcategory=keychains","/lifestyle/collection/?subcategory=keychains"]
  ]){
    const r=await get(old);
    assert.equal(r.status,308,old);
    assert.equal(new URL(r.headers.get("location"),base).href,base+target);
  }
  for(const path of ["/.env","/.git/config","/private/","/woocommerce/acceptance-test.php","/package.json"]){
    let response = await get(path);
    if(response.status===308){
      assert.equal(response.headers.get("location"),path+"/");
      response = await get(path+"/");
    }
    assert.equal(response.status,404,path);
  }
  console.log(pages.length,"pages, health, private cache policy, hidden files and redirects verified");
} finally {
  child.kill("SIGTERM");
  await Promise.race([exited,delay(10000,null,{ref:false})]);
  if(child.exitCode===null&&!child.signalCode)child.kill("SIGKILL");
}
execFileSync(process.execPath,["scripts/scan-release.mjs"],{stdio:"inherit"});
execFileSync(process.execPath,["scripts/seo-audit.mjs","--mode=validate"],{stdio:"inherit"});
