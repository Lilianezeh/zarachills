import assert from "node:assert/strict";
import { test } from "node:test";
import { summarizeRatings } from "./ratings.ts";

test("average (one decimal) and count per product", () => {
  const map = summarizeRatings([
    { product_id: "a", rating: 5 },
    { product_id: "a", rating: 4 },
    { product_id: "a", rating: 4 },
    { product_id: "b", rating: 2 },
  ]);
  assert.deepEqual(map.get("a"), { average: 4.3, count: 3 });
  assert.deepEqual(map.get("b"), { average: 2, count: 1 });
});

test("a product with no reviews has no summary", () => {
  assert.equal(summarizeRatings([]).get("a"), undefined);
});
