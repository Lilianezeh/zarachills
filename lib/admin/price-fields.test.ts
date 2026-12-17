import assert from "node:assert/strict";
import { test } from "node:test";
import { type PriceFields, editPrices, loadPrices, priceFieldErrors, savedPrices } from "./price-fields.ts";

const EMPTY = loadPrices(null, null);
const typed = (start: PriceFields, ...edits: ["original" | "percent" | "price", string][]) =>
  edits.reduce((s, [field, value]) => editPrices(s, field, value), start);
const shown = ({ original, percent, price }: PriceFields) => [original, percent, price];

test("loads saved prices into the three fields", () => {
  assert.deepEqual(shown(loadPrices(3500, 4500)), ["4500", "22.2", "3500"]);
  assert.deepEqual(shown(loadPrices(1500, null)), ["1500", "", "1500"]);
  assert.deepEqual(shown(EMPTY), ["", "", ""]);
});

test("without a discount the selling price follows the original", () => {
  assert.deepEqual(shown(typed(EMPTY, ["original", "4"], ["original", "45"])), ["45", "", "45"]);
  assert.deepEqual(shown(typed(loadPrices(1500, null), ["original", "1800"])), ["1800", "", "1800"]);
});

test("typing a discount calculates the selling price", () => {
  assert.deepEqual(shown(typed(EMPTY, ["original", "4500"], ["percent", "20"])), ["4500", "20", "3600"]);
});

test("typing a selling price calculates the discount", () => {
  assert.deepEqual(shown(typed(EMPTY, ["original", "4500"], ["price", "3500"])), ["4500", "22.2", "3500"]);
  assert.deepEqual(shown(typed(EMPTY, ["price", "3500"], ["original", "4500"])), ["4500", "22.2", "3500"]);
});

test("clearing the discount sets the selling price back to the original", () => {
  assert.deepEqual(shown(typed(loadPrices(3500, 4500), ["percent", ""])), ["4500", "", "4500"]);
});

test("changing the original keeps whichever of discount or selling price was typed", () => {
  assert.deepEqual(shown(typed(EMPTY, ["original", "4500"], ["percent", "20"], ["original", "5000"])), ["5000", "20", "4000"]);
  // Saved discounted item: the selling price stays, also while the original is retyped digit by digit.
  const retyped = typed(loadPrices(3500, 4500), ["original", ""], ["original", "3500"], ["original", "35000"]);
  assert.deepEqual(shown(retyped), ["35000", "90", "3500"]);
});

test("a discount outside 0-90 leaves the selling price alone and shows an error", () => {
  const s = typed(EMPTY, ["original", "4500"], ["percent", "95"]);
  assert.equal(s.price, "4500");
  assert.equal(priceFieldErrors(s).percent, "Discount must be between 0% and 90%.");
  assert.equal(priceFieldErrors(typed(s, ["percent", "-5"])).percent, "Discount must be between 0% and 90%.");
});

test("a discount needs a selling price below the original", () => {
  const s = typed(EMPTY, ["original", "4"], ["percent", "10"]); // 3.6 rounds back up to 4
  assert.equal(priceFieldErrors(s).price, "With a discount, the selling price must be lower than the original price.");
});

test("field errors name the field at fault", () => {
  assert.match(priceFieldErrors(EMPTY).original!, /original price/);
  assert.match(priceFieldErrors(typed(EMPTY, ["original", "4500"], ["price", "5000"])).price!, /higher than the original/);
  assert.match(priceFieldErrors(typed(EMPTY, ["original", "4500"], ["price", "0"])).price!, /more than ₦0/);
  assert.deepEqual(priceFieldErrors(loadPrices(3500, 4500)), {});
  assert.deepEqual(priceFieldErrors(loadPrices(1500, null)), {});
});

test("sends the selling and original prices as numbers", () => {
  assert.deepEqual(savedPrices(loadPrices(3500, 4500)), { price: 3500, original_price: 4500 });
});
