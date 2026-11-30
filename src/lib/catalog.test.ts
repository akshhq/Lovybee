import assert from "node:assert/strict";
import test from "node:test";
import {
  filterProducts,
  getActiveSubcategories,
  getFeaturedProducts,
  getProductBySlug,
  getRelatedProducts,
  getVisibleProducts,
  hasMarketplaceUrl,
} from "./catalog";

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
    category: "3d-creations",
    subcategory: "lamps-lighting",
  });
  assert.equal(lamps.length, 3);
  assert.ok(lamps.every((p) => p.category === "3d-creations" && p.subcategory === "lamps-lighting"));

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
  const beautySubs = getActiveSubcategories("beauty-lifestyle");
  assert.deepEqual(
    beautySubs.map((s) => s.slug),
    ["acne-patches", "lip-balm-eyeliner-holders", "keychains"]
  );
});

test("hasMarketplaceUrl honestly reports false when URLs are empty", () => {
  const visible = getVisibleProducts();
  for (const product of visible) {
    const status = hasMarketplaceUrl(product);
    assert.equal(status.amazon, Boolean(product.amazonUrl));
    assert.equal(status.flipkart, Boolean(product.flipkartUrl));
  }
});
