import assert from "node:assert/strict";
import { test } from "node:test";
import { dateParam, dayRange } from "./order-filters.ts";

test("only real YYYY-MM-DD dates are accepted", () => {
  assert.equal(dateParam("2026-12-01"), "2026-12-01");
  assert.equal(dateParam("2026-02-31"), undefined);
  assert.equal(dateParam("01/12/2026"), undefined);
  assert.equal(dateParam(null), undefined);
});

test("range covers whole Lagos days, end date included, and swaps a reversed range", () => {
  assert.deepEqual(dayRange("2026-12-01", "2026-12-02"), {
    gte: "2026-11-30T23:00:00.000Z",
    lt: "2026-12-02T23:00:00.000Z",
  });
  assert.deepEqual(dayRange("2026-12-02", "2026-12-01"), dayRange("2026-12-01", "2026-12-02"));
  assert.deepEqual(dayRange(undefined, "2026-12-01"), { gte: undefined, lt: "2026-12-01T23:00:00.000Z" });
});
