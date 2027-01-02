import assert from "node:assert/strict";
import test from "node:test";
import { searchCases } from "./search-cases.test";
import { safeMarketplaceUrl } from "./marketplaces";
import { existsSync } from "node:fs";
import { galleryImages, isProductPhoto } from "./productMedia";
import { getTurntableFrames } from "./turntable";
import { collectionHref, collectionLabels, orderedCategories } from "../config/categories";
import {
  filterProducts,
  getActiveSubcategories,
  getFeaturedProducts,
  getProductBySlug,
  getRelatedProducts,
  getVisibleProducts,
  hasMarketplaceUrl,
} from "./catalog";

test("gallery puts the main view first and retains original variant image references", () => {
  for (const product of getVisibleProducts()) {
    const images = galleryImages(product);
    assert.equal(images.length, product.images.length);
    assert.equal(images[0].src, product.featuredImage.src);
    for (const variant of product.variants ?? []) {
      if (variant.imageIndex !== undefined) assert.ok(images.includes(product.images[variant.imageIndex]));
    }
  }
  const spiral = getProductBySlug("spiral-vase-3d-lamp-blue")!;
  const reversed = { ...spiral, images: [...spiral.images].reverse() };
  assert.equal(galleryImages(reversed)[0].src, spiral.featuredImage.src);
});

test("only complete, approved 3D frame sets enable a turntable", () => {
  const lamp = getProductBySlug("spiral-vase-3d-lamp-blue")!;
  const beauty = getProductBySlug("korean-nails-butterfly")!;
  const counts = { [lamp.id]: 24, [beauty.id]: 24 };
  assert.deepEqual(getTurntableFrames(beauty, counts, () => true), []);
  assert.deepEqual(getTurntableFrames(lamp, {}, () => true), []);
  assert.deepEqual(getTurntableFrames(lamp, counts, (url) => !url.endsWith("/008.webp")), []);
  const keyed = {[lamp.id+"/blue"]:36};
  assert.equal(getTurntableFrames(lamp,keyed,()=>true,"blue").length,36);
  assert.deepEqual(getTurntableFrames(lamp,keyed,()=>true,"white"),[]);
  assert.deepEqual(getTurntableFrames(lamp,counts,()=>true,"blue"),[]);
  assert.deepEqual(getTurntableFrames(lamp,{[lamp.id]:23},()=>true),[]);
  const frames = getTurntableFrames(lamp, counts, () => true);
  assert.equal(frames.length, 24);
  assert.equal(frames[0], "/images/turntables/lamp-blue/001.webp");
  assert.equal(frames.at(-1), "/images/turntables/lamp-blue/024.webp");
});

test("catalog returns visible products and non-empty featured subset", () => {
  const visible = getVisibleProducts();
  assert.equal(visible.length, 19);
  const featured = getFeaturedProducts();
  assert.ok(featured.length > 0);
  assert.ok(featured.every((p) => p.featured && p.visible));

  assert.equal(new Set(visible.flatMap(p=>p.sku??[])).size,16);
  assert.equal(visible.filter(p=>p.listedPrice!==undefined).length,17);
  assert.ok(visible.every(p=>!p.variants && !p.wooId));
  for(const p of visible){
    for(const choice of p.relatedChoices??[])assert.ok(getProductBySlug(choice.slug));
    assert.ok(p.thumbnail && existsSync("public"+p.thumbnail));
  }
});

test("filterProducts supports category, subcategory, search query, and sorting", () => {
  const lamps = filterProducts({
    category: "lifestyle",
    subcategory: "lamps-lighting",
  });
  assert.equal(lamps.length, 3);
  assert.ok(lamps.every((p) => p.category === "lifestyle" && p.subcategory === "lamps-lighting"));

  const acneSearch = filterProducts({ query: "pimple patch" });
  assert.equal(acneSearch.length, 2);

  const asc = filterProducts({ sort: "name-asc" });
  for (let i = 1; i < asc.length; i++) {
    assert.ok(asc[i - 1].name.localeCompare(asc[i].name) <= 0);
  }
});

test("getProductBySlug and getRelatedProducts work for valid slugs", () => {
  const lamp = getProductBySlug("spiral-vase-3d-lamp-white");
  if (!lamp) throw new Error("Expected spiral lamp product");
  const related = getRelatedProducts(lamp, 4);
  assert.ok(related.length > 0);
  assert.ok(related.every((item) => item.id !== lamp.id && item.category === lamp.category));
});

test("getActiveSubcategories only returns subcategories with visible products", () => {
  const beautySubs = getActiveSubcategories("skin-care-beauty");
  assert.deepEqual(
    beautySubs.map((s) => s.slug),
    ["acne-patches", "korean-nails"]
  );
});

test("collection links select populated types and cover every visible product once", () => {
  for (const { slug, href } of orderedCategories) {
    const listing = collectionHref(slug);
    assert.equal(listing, href + "collection/");
    const ids = getActiveSubcategories(slug).flatMap((type) => {
      assert.ok(collectionLabels[type.slug]);
      const url = new URL(collectionHref(slug, type.slug), "https://example.test");
      assert.equal(url.pathname, listing);
      assert.equal(url.searchParams.get("subcategory"), type.slug);
      const matches = filterProducts({ category: slug, subcategory: type.slug });
      assert.ok(matches.length);
      return matches.map((product) => product.id);
    });
    assert.deepEqual(ids.sort(), filterProducts({ category: slug }).map((product) => product.id).sort());
  }
});

test("hasMarketplaceUrl honestly reports false when URLs are empty", () => {
  const visible = getVisibleProducts();
  for (const product of visible) {
    const status = hasMarketplaceUrl(product);
    assert.equal(status.amazon, Boolean(product.amazonUrl));
    assert.equal(status.flipkart, Boolean(product.flipkartUrl));
  }
});

test("campaign artwork and collages stay out of primary photos", () => {
  const products = getVisibleProducts();
  assert.equal(products.flatMap(p=>p.images).length,82);
  for(const p of products){
    assert.ok(isProductPhoto(p.featuredImage));
    let artwork=false;
    for(const image of galleryImages(p)){
      assert.ok(existsSync("public"+image.src));
      if(!isProductPhoto(image))artwork=true;
      else assert.equal(artwork,false);
    }
  }
  assert.equal(filterProducts({category:"skin-care-beauty"}).length,7);
  assert.equal(filterProducts({category:"lifestyle"}).length,12);
});

for(const {query,expected} of searchCases){
  test("catalogue search "+query,()=>{
    assert.deepEqual(filterProducts({query}).map(p=>p.id).sort(),[...expected].sort());
  });
}

test("the two collections expose only populated, non-overlapping categories",()=>{
 assert.deepEqual(orderedCategories.map(c=>c.slug).sort(),["lifestyle","skin-care-beauty"]);
 assert.deepEqual(getActiveSubcategories("lifestyle").map(c=>c.slug).sort(),["gaming-accessories","home-decor","idols","lamps-lighting"]);
 assert.equal(filterProducts({query:"idols"}).length,4);
 assert.equal(filterProducts({subcategory:"home-decor"}).length,2);
 assert.equal(filterProducts({query:"skincare"}).length,2);
 for(const c of orderedCategories)for(const sub of c.subcategories){
   assert.equal(sub.category,c.slug);
   assert.equal(sub.name,collectionLabels[sub.slug]);
 }
});

import { discoveryMap } from "./discovery";
import { buildPageMetadata, buildProductJsonLd, buildRootJsonLd } from "./seo";
import { buyingNote, guides } from "./buying";

test("discovery covers only approved, populated canonical pages",()=>{
  assert.deepEqual(discoveryMap(false),[]);
  const map=discoveryMap(true);
  assert.equal(map.length,33);
  assert.equal(new Set(map.map(e=>e.url)).size,map.length);
  for (const entry of map) {
    assert.match(entry.url,/^https:\/\/lovybee\.com\/(?:[a-z0-9-]+\/)*$/);
    assert.equal(entry.lastModified,undefined);
    assert.doesNotMatch(entry.url,/checkout|cart|wishlist|account|terms|privacy|shipping|search/);
  }
  for (const category of getActiveSubcategories()) {
    assert.ok(guides[category.slug]);
    assert.ok(map.some(e=>e.url.endsWith("/category/"+category.slug+"/")));
  }
  const rows=getVisibleProducts();
  for (const p of rows) {
    assert.ok(buyingNote(p));
    assert.ok(map.find(e=>e.url.endsWith("/products/"+p.slug+"/"))?.images?.length);
    assert.doesNotMatch(JSON.stringify(buildProductJsonLd(p)),/Offer|AggregateRating|InStock|priceCurrency/);
  }
  const escaped = discoveryMap(true,[{...rows[0],images:[{src:"/images/a&b.webp",alt:"A & B"}]}]);
  assert.match(escaped.at(-1)?.images?.[0] ?? "",/a&amp;b/);
  const limited=discoveryMap(true,rows.map(p=>({...p,visible:p.subcategory==="acne-patches"})));
  assert.ok(!limited.some(e=>e.url.includes("lifestyle")||e.url.includes("lamp")));
});

test("metadata cannot grant indexing by page override",()=>{
  const md=buildPageMetadata({title:"Category",description:"Description",path:"/shop/",index:true,follow:true});
  assert.equal(md.alternates?.canonical,"https://lovybee.com/shop/");
  assert.equal(typeof md.robots==="object" && md.robots?.index,false);
  const org=buildRootJsonLd()["@graph"][0];
  assert.equal(org.name,"LovyBee");
  assert.equal(org["@id"],"https://lovybee.com/#organization");
});


test("marketplace destinations accept only explicit HTTPS product URLs on the intended domains", () => {
  const amazon = "https://www.amazon.in/item/dp/B012345678";
  const flipkart = "https://www.flipkart.com/item/p/itm123abc";
  assert.equal(safeMarketplaceUrl(amazon, "amazon"), amazon);
  assert.equal(safeMarketplaceUrl(flipkart, "flipkart"), flipkart);
  for(const url of [undefined, "", "javascript:alert(1)", "https://www.amazon.in.evil.test/dp/B012345678", "http://amazon.in/dp/B012345678", "https://amazon.in/s?k=lovybee", "https://www.amazon.in:8443/dp/B012345678", "https://user@amazon.in/dp/B012345678", flipkart]) assert.equal(safeMarketplaceUrl(url, "amazon"), undefined);
  for(const url of [undefined, "", "https://flipkart.com/search?q=lovybee", "https://flipkart.com.evil.test/item/p/itm123abc", amazon]) assert.equal(safeMarketplaceUrl(url, "flipkart"), undefined);
});
