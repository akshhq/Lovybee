import assert from "node:assert/strict";
import test from "node:test";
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
  const spiral = getProductBySlug("spiral-swirl-3d-printed-lamp")!;
  const reversed = { ...spiral, images: [...spiral.images].reverse() };
  assert.deepEqual(galleryImages(reversed), spiral.images);
});

test("only complete, approved 3D frame sets enable a turntable", () => {
  const lamp = getProductBySlug("mountain-peak-ambient-lamp")!;
  const beauty = getProductBySlug("embossed-mini-storage-keychain")!;
  const counts = { [lamp.id]: 12, [beauty.id]: 12 };
  assert.deepEqual(getTurntableFrames(beauty, counts, () => true), []);
  assert.deepEqual(getTurntableFrames(lamp, {}, () => true), []);
  assert.deepEqual(getTurntableFrames(lamp, counts, (url) => !url.endsWith("/008.webp")), []);
  const frames = getTurntableFrames(lamp, counts, () => true);
  assert.equal(frames.length, 12);
  assert.equal(frames[0], "/images/turntables/lb-3d-002/001.webp");
  assert.equal(frames.at(-1), "/images/turntables/lb-3d-002/012.webp");
});

test("catalog returns visible products and non-empty featured subset", () => {
  const visible = getVisibleProducts();
  assert.equal(visible.length, 14, `expected 14 visible products, got ${visible.length}`);
  const featured = getFeaturedProducts();
  assert.ok(featured.length > 0);
  assert.ok(featured.every((p) => p.featured && p.visible));

  const miniKeychain = getProductBySlug("embossed-mini-storage-keychain");
  assert.ok(miniKeychain, "expected unified embossed-mini-storage-keychain product");
  assert.equal(miniKeychain.variants?.length, 3);
  assert.equal(miniKeychain.images.length, 3);
});

test("filterProducts supports category, subcategory, search query, and sorting", () => {
  const lamps = filterProducts({
    category: "lifestyle",
    subcategory: "lamps-lighting",
  });
  assert.equal(lamps.length, 3);
  assert.ok(lamps.every((p) => p.category === "lifestyle" && p.subcategory === "lamps-lighting"));

  const acneSearch = filterProducts({ query: "hydrocolloid" });
  assert.equal(acneSearch.length, 2);

  const asc = filterProducts({ sort: "name-asc" });
  for (let i = 1; i < asc.length; i++) {
    assert.ok(asc[i - 1].name.localeCompare(asc[i].name) <= 0);
  }
});

test("getProductBySlug and getRelatedProducts work for valid slugs", () => {
  const lamp = getProductBySlug("botanical-leaf-translucent-table-lamp");
  if (!lamp) throw new Error("Expected botanical lamp product");
  const related = getRelatedProducts(lamp, 4);
  assert.ok(related.length > 0);
  assert.ok(related.every((item) => item.id !== lamp.id && item.category === lamp.category));
});

test("getActiveSubcategories only returns subcategories with visible products", () => {
  const beautySubs = getActiveSubcategories("skin-care-beauty");
  assert.deepEqual(
    beautySubs.map((s) => s.slug),
    ["acne-patches", "lip-balm-eyeliner-holders"]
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
  const artworkOnly = products.filter((p) => !p.images.some(isProductPhoto));
  assert.deepEqual(artworkOnly.map((p) => p.id), [
    "lb-3d-008", "lb-3d-009", "lb-bl-001", "lb-bl-003", "lb-bl-004",
  ]);
  const spiral = getProductBySlug("spiral-swirl-3d-printed-lamp");
  assert.ok(spiral);
  assert.ok(isProductPhoto(spiral.featuredImage));
  assert.equal(isProductPhoto(spiral.images[1]), false);
});

test("new categories classify every product once, with general storage in Lifestyle", () => {
  assert.deepEqual(orderedCategories.map(c=>c.name), ["Skin care & Beauty","Lifestyle"]);
  assert.equal(filterProducts({category:"skin-care-beauty"}).length,4);
  assert.equal(filterProducts({category:"lifestyle"}).length,10);
  assert.equal(getProductBySlug("embossed-mini-storage-keychain")?.category,"lifestyle");
  assert.equal(getProductBySlug("butterfly-lip-balm-eyeliner-holder-keychain")?.category,"skin-care-beauty");
});
