import assert from "node:assert/strict";
import test from "node:test";
import { analyticsAllowed } from "./analytics";

test("measurement is confined to clean public catalogue routes", () => {
  for (const path of ["/", "/shop/", "/lifestyle/", "/skin-care-beauty/collection/", "/category/lamps/", "/products/test-item/", "/about/"]) {
    assert.equal(analyticsAllowed(path, "", false), true, path);
    assert.equal(analyticsAllowed(path, "q=private", false), false, path);
    assert.equal(analyticsAllowed(path, "", true), false, path);
  }
  for (const path of ["/cart/", "/checkout/", "/account/profile/", "/contact/", "/wishlist/", "/api/health/", "/product/", "/admin/", "/products/", "/products/extra/secret/"]) {
    assert.equal(analyticsAllowed(path, "", false), false, path);
  }
});
