import assert from "node:assert/strict";
import { test } from "node:test";
import { createMemoryLimiter } from "./memory-limit.ts";

test("allows max attempts in the window, then blocks", () => {
  const hit = createMemoryLimiter();
  const results = [1, 2, 3, 4, 5, 6, 7].map((i) => hit("contact:a", 5, 600, i * 1000));
  assert.deepEqual(results, [true, true, true, true, true, false, false]);
});

test("keys are counted separately and old attempts expire", () => {
  const hit = createMemoryLimiter();
  assert.equal(hit("a", 1, 600, 0), true);
  assert.equal(hit("b", 1, 600, 0), true);
  assert.equal(hit("a", 1, 600, 599_999), false);
  // the blocked attempt is not recorded, so the window runs from the allowed one
  assert.equal(hit("a", 1, 600, 600_000), true);
});

test("a step in the system clock does not reset the count", (t) => {
  const hit = createMemoryLimiter();
  assert.equal(hit("a", 1, 600), true);
  const later = Date.now() + 12 * 60 * 60 * 1000;
  t.mock.method(Date, "now", () => later);
  assert.equal(hit("a", 1, 600), false);
});
