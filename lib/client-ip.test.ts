import assert from "node:assert/strict";
import { test } from "node:test";
import { clientIp } from "./client-ip.ts";

const from = (h: Record<string, string>) => clientIp(new Headers(h));

test("prefers Netlify's header, which the visitor cannot spoof", () => {
  assert.equal(from({ "x-nf-client-connection-ip": "1.1.1.1", "x-forwarded-for": "9.9.9.9" }), "1.1.1.1");
});

test("falls back to x-real-ip, then the first x-forwarded-for entry, then 'unknown'", () => {
  assert.equal(from({ "x-real-ip": "2.2.2.2" }), "2.2.2.2");
  assert.equal(from({ "x-forwarded-for": "3.3.3.3, 4.4.4.4" }), "3.3.3.3");
  assert.equal(from({}), "unknown");
});
