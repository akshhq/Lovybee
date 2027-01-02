import {test} from "node:test";
import assert from "node:assert/strict";
import {once} from "node:events";
import {categories,loadProducts,normalizeProducts,startMockServer} from "./mock-products.mjs";
test("fetches exactly the approved categories, strips extraneous data and marks non-purchasable",async()=>{
  const calls=[];
  const products=await loadProducts(async url=>{
    const category=new URL(url).pathname.split("/").at(-1);
    calls.push(category);return Response.json({products:[
      {id:1,title:"Example",category,price:12.5,stock:3,reviews:[{reviewerEmail:"not-needed"}]},
      {id:2,title:"Other",category:"laptops",price:1,stock:3},
      {id:3,title:"Bad",category,price:-1,stock:3}
    ]});
  });
  assert.deepEqual(calls,Object.keys(categories));assert.equal(products.length,4);
  assert.ok(products.every(p=>p.mock&&!p.purchasable&&!Object.hasOwn(p,"reviews")));
  assert.throws(()=>normalizeProducts({products:[]},"laptops"));
});
test("loopback mock REST API has no write routes and no indexing",async()=>{
  const server=startMockServer(0,async()=>[{mock:true,purchasable:false}]);
  try{
    await once(server,"listening");
    const base="http://127.0.0.1:"+server.address().port;
    const response=await fetch(base+"/api/mock-products");
    assert.match(response.headers.get("x-robots-tag"),/noindex/);
    assert.deepEqual(await response.json(),{mock:true,products:[{mock:true,purchasable:false}]});
    assert.equal((await fetch(base+"/api/mock-products",{method:"POST"})).status,405);
    assert.equal((await fetch(base+"/checkout")).status,404);
  }finally{await new Promise(resolve=>server.close(resolve));}
});
