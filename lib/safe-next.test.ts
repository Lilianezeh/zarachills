import assert from "node:assert/strict";
import { test } from "node:test";
import { safeNextPath } from "./safe-next.ts";

test("keeps same-site paths", () => {
  assert.equal(safeNextPath("/account"), "/account");
  assert.equal(safeNextPath("/account?reset=1"), "/account?reset=1");
});

test("rejects anything that could leave the site", () => {
  for (const bad of ["https://evil.com", "//evil.com", "/\\evil.com", "evil.com", "javascript:alert(1)", "/a\nb", "", null, undefined]) {
    assert.equal(safeNextPath(bad as string | null), "/account", String(bad));
  }
  assert.equal(safeNextPath("//x", "/"), "/");
});
