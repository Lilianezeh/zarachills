import assert from "node:assert/strict";
import { test } from "node:test";
import { safeAnalyticsPath } from "./analytics-url.ts";

test("order links, account and admin pages are never reported", () => {
  for (const path of ["/order-confirmation/abc", "/account", "/admin", "/admin/orders"]) {
    assert.equal(safeAnalyticsPath(path, "?t=secret"), null, path);
  }
});

test("only known harmless query parameters are kept", () => {
  assert.equal(safeAnalyticsPath("/shop", "?goal=energy&utm_source=ig&t=x&code=y&token_hash=z"), "/shop?goal=energy&utm_source=ig");
  assert.equal(safeAnalyticsPath("/", ""), "/");
});
