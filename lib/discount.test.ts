import assert from "node:assert/strict";
import { test } from "node:test";
import { compareAtFor, discountInfo, percentOff, priceError, priceFromPercent } from "./discount.ts";

test("selling price is original less the percent, rounded to whole naira", () => {
  assert.equal(priceFromPercent(4500, 20), 3600);
  assert.equal(priceFromPercent(4500, 22.2), 3501); // 3501.0
  assert.equal(priceFromPercent(3333, 15), 2833); // 2833.05
  assert.equal(priceFromPercent(1010, 50), 505);
  assert.equal(priceFromPercent(4500, 0), 4500);
});

test("percent off is shown to one decimal", () => {
  assert.equal(percentOff(4500, 3500), 22.2);
  assert.equal(percentOff(8000, 6000), 25);
  assert.equal(percentOff(3000, 2000), 33.3);
});

test("shop badge and saving come from the saved prices", () => {
  assert.deepEqual(discountInfo(3500, 4500), { original: 4500, saving: 1000, percent: 22 });
  assert.deepEqual(discountInfo(6000, 8000), { original: 8000, saving: 2000, percent: 25 });
});

test("no badge when there is no real discount", () => {
  assert.equal(discountInfo(3500, null), null);
  assert.equal(discountInfo(3500, 0), null);
  assert.equal(discountInfo(3500, 3500), null);
  assert.equal(discountInfo(3500, 3000), null);
  assert.equal(discountInfo(0, 3000), null);
});

test("accepts a price with or without a discount", () => {
  assert.equal(priceError(4500, 4500), null);
  assert.equal(priceError(4500, 3500), null);
  assert.equal(priceError(4500, 450), null); // exactly 90% off
  assert.equal(priceError(1004, 100), null); // 90% of 1004 rounds down to 100
});

test("rejects missing, zero or fractional prices", () => {
  assert.equal(priceError(0, 100)?.field, "original");
  assert.equal(priceError(99.5, 50)?.field, "original");
  assert.equal(priceError(4500, 0)?.field, "price");
  assert.equal(priceError(4500, -1)?.field, "price");
  assert.equal(priceError(4500, 3500.5)?.field, "price");
  assert.match(priceError(4500, 0)!.message, /more than ₦0/);
});

test("rejects a selling price above the original", () => {
  assert.deepEqual(priceError(3500, 4500), {
    field: "price",
    message: "Selling price cannot be higher than the original price.",
  });
});

test("rejects more than 90% off", () => {
  assert.match(priceError(4500, 449)!.message, /more than 90%.*₦450/);
});

test("saves the original as compare-at price only when there is a discount", () => {
  assert.equal(compareAtFor(4500, 3500), 4500);
  assert.equal(compareAtFor(4500, 4500), null);
});
