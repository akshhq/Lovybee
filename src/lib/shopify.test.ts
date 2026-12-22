import { strict as assert } from "node:assert";
import test from "node:test";
import { createCart, readOptions } from "./shopify";

// Fixture only. Every fetch is intercepted, including unexpected requests.
const gid = "gid://shopify/ProductVariant/102";
const shop = {
  domain: "shop.invalid", checkoutHost: "checkout.invalid", handle: "fixture-spiral",
  ids: { "spiral-blue": gid },
};
const selection = [{ option: "spiral-blue", quantity: 2 }];
const variant = {
  id: gid, title: "Blue", availableForSale: true, product: {handle: shop.handle},
  price: {amount: "400", currencyCode: "INR"},
};
const checkoutUrl = "https://checkout.invalid/cart/c/fixture";
const totalAmount = { amount: "876.54", currencyCode: "INR" };
const cart = {
  lines: {nodes: [{quantity: 2, merchandise: variant}]},
  cost: {totalAmount}, checkoutUrl,
};

test("public product reads distinguish missing, unavailable and mismatched variants", async t => {
  let nodes = [variant];
  t.mock.method(globalThis, "fetch", async () => Response.json({data: {
    product: {variants: {nodes}},
  }}));
  assert.deepEqual((await readOptions(shop))["spiral-blue"], variant);
  nodes = [];
  assert.deepEqual(await readOptions(shop), {});
  nodes = [{...variant, availableForSale: false}];
  assert.equal((await readOptions(shop))["spiral-blue"].availableForSale, false);
  nodes = [{...variant, title: "White"}];
  await assert.rejects(readOptions(shop));
});

test("checkout sends only variant IDs and quantities and uses the returned total", async t => {
  const request = t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    assert.equal(url, "https://shop.invalid/api/2026-10/graphql.json");
    const body = JSON.parse(String(init.body));
    assert.deepEqual(body.variables, {lines: [{merchandiseId: gid, quantity: 2}]});
    assert.doesNotMatch(body.query, /buyerIdentity|customer|cartId/);
    return Response.json({data: {cartCreate: {cart, warnings: [], userErrors: []}}});
  });
  assert.deepEqual(await createCart(shop, selection), {total: totalAmount});
  assert.deepEqual(await createCart(shop, selection, true), {total: totalAmount, checkoutUrl});
  for (const quantity of [0, -1, 0.5, Infinity]) {
    await assert.rejects(createCart(shop, [{option: "spiral-blue", quantity}]));
  }
  await assert.rejects(createCart(shop, [{option: "spiral-white", quantity: 1}]));
  assert.equal(request.mock.callCount(), 2);
});

test("reject partial carts, errors, stock changes and unsafe checkout destinations", async t => {
  let result: unknown;
  t.mock.method(globalThis, "fetch", async () => Response.json(result));
  const valid = {cart, warnings: [], userErrors: []};
  for (const patch of [
    {cart: null}, {userErrors: [{}]}, {warnings: [{}]},
    {cart: {...cart, lines: {nodes: []}}},
    {cart: {...cart, lines: {nodes: [{quantity: 1, merchandise: variant}]}}},
    {cart: {...cart, lines: {nodes: [{quantity: 2, merchandise: {...variant, availableForSale: false}}]}}},
    ...["http://checkout.invalid/cart/c/1", "https://checkout.invalid.other.invalid/cart/c/1",
      "https://checkout.invalid/redirect", "https://user@checkout.invalid/cart/c/1"]
      .map(url => ({cart: {...cart, checkoutUrl: url}})),
  ]) {
    result = {data: {cartCreate: {...valid, ...patch}}};
    await assert.rejects(createCart(shop, selection, true));
  }
  result = {data: {cartCreate: valid}, errors: [{}]};
  await assert.rejects(createCart(shop, selection, true));
});
