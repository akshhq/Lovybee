import test from "node:test";
import assert from "node:assert/strict";
import {snapshot,validate} from "./snapshot.mjs";

test("disconnected catalogue validates without adding prices",async()=>{
  const rows=await snapshot();
  assert.equal(rows.length,19);
  assert.equal(rows.filter(p=>p.listedPrice!==undefined).length,17);
  assert.equal(validate(rows),validate(await snapshot()));
  const p=rows[0];
  assert.throws(()=>validate([]));
  assert.throws(()=>validate([p,p]));
  for(const changes of [{images:[]},{sku:"lbhs1"},{listedPrice:0},{slug:"../file"},{subcategory:"unknown"}])
    assert.throws(()=>validate([{...p,...changes}]));
  await assert.rejects(snapshot("https://store.lovybee.com.example.test"));
});
test("Woo snapshot preserves known SKU URLs and omits changing offer fields",async t=>{
  const origin="https://staging.lovybee.com";
  const local=(await snapshot()).find(p=>p.sku);
  const item={id:72,type:"simple",slug:"new-name",name:"Lamp",sku:local.sku,parent:0,
    short_description:"Table lamp",is_password_protected:false,is_purchasable:true,is_in_stock:true,
    prices:{price:"49900",currency_code:"INR",currency_minor_unit:2},
    categories:[{slug:local.category},{slug:local.subcategory}],
    images:[{src:origin+"/wp-content/uploads/shot.webp"}]};
  t.mock.method(globalThis,"fetch",async()=>Response.json([item]));
  const rows=await snapshot(origin);
  assert.equal(rows[0].slug,local.slug);
  assert.equal(rows[0].listedPrice,undefined);
  const digest=validate(rows);
  item.prices.price="57900";
  item.is_in_stock=false;
  assert.equal(validate(await snapshot(origin)),digest);
  item.slug="another";
  item.sku="NEW-1";
  assert.equal((await snapshot(origin))[0].slug,"another");
  item.prices.currency_code="USD";
  await assert.rejects(snapshot(origin));
});
