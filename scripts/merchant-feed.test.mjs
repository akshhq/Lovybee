import test from "node:test";
import assert from "node:assert/strict";
import { feedXml, merchantItems, requireApproval } from "./merchant-feed.mjs";

const image={src:"https://store.lovybee.com/wp-content/uploads/item.webp",alt:"Product"};
const product={id:"woo-41",wooId:41,wooSlug:"lamp",name:"Blue & white",sku:"A1",
  category:"lifestyle",subcategory:"lamps-lighting",visible:true,images:[image],shortDescription:"Lamp <small>"};
const approval={parentId:41,id:41,sku:"A1",condition:"new",noIdentifiersAssigned:true};
const offer={id:41,price:{paise:12345},available:true,max:1};
const data={products:[{...product,slug:"woo-41"}],shop:{origin:"https://store.lovybee.com",
  mapping:{"woo-41|":approval}},offers:{"woo-41|":offer}};

test("merchant gate blocks the disconnected and read-only releases",()=>{
  assert.throws(()=>requireApproval({}, {mode:"release"}));
  assert.throws(()=>requireApproval({}, {mode:"production",indexing:true,handoff:false}));
  assert.throws(()=>requireApproval({}, {mode:"production",indexing:true,handoff:true}));
});
test("feed uses exact INR and approved identifiers and rejects stale or unavailable items",()=>{
  const result=feedXml(merchantItems(data,[approval]));
  assert.match(result,/Blue &amp; white/);
  assert.match(result,/Lamp &lt;small&gt;/);
  assert.match(result,/123.45 INR/);
  assert.match(result,/identifier_exists>no/);
  for(const change of [{sku:"A2"},{id:42},{parentId:0},{condition:""},{noIdentifiersAssigned:false},
    {gtin:"00012345600018",noIdentifiersAssigned:false},{mpn:"A"}])
    assert.throws(()=>merchantItems(data,[{...approval,...change}]));
  for(const change of [{available:false},{max:0},{id:99},{price:{paise:0}}])
    assert.throws(()=>merchantItems({...data,offers:{"woo-41|":{...offer,...change}}},[approval]));
  assert.throws(()=>merchantItems(data,[approval,approval]));
});
test("feed selects the child with its own group, attribute and deep link",()=>{
  const row={...approval,id:42,sku:"B1"};
  const variable={...data,products:[{...data.products[0],variants:[{id:"42",name:"Blue",sku:"B1",attributes:[{name:"Colour",value:"Blue"}]}]}],
    shop:{...data.shop,mapping:{"woo-41|42":row}},offers:{"woo-41|42":{...offer,id:42}}};
  const [item]=merchantItems(variable,[row]);
  assert.equal(item.item_group_id,"woo-41");
  assert.equal(item.color,"Blue");
  assert.equal(item.id,"B1");
  assert.equal(item.link,"https://lovybee.com/products/lamp/?variant=42");
});
