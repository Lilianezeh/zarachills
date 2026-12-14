import assert from "node:assert/strict";
import { test } from "node:test";
import { isOutOfStock } from "./stock.ts";

test("only stock = 0 is out of stock", () => {
  assert.equal(isOutOfStock({ stock: 0 }), true);
  assert.equal(isOutOfStock({ stock: null }), false);
  assert.equal(isOutOfStock({}), false);
  assert.equal(isOutOfStock({ stock: 12 }), false);
});
