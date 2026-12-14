import assert from "node:assert/strict";
import { test } from "node:test";
import { csvCell, imageProblem, searchTerm, slugify, splitList, toCsv } from "./text.ts";

test("slugify", () => {
  assert.equal(slugify("Slim Rush!"), "slim-rush");
  assert.equal(slugify("Revive+"), "revive");
  assert.equal(slugify("Hydration 101: Why Water Alone Isn't Enough"), "hydration-101-why-water-alone-isnt-enough");
  assert.equal(slugify("Café & Bar"), "cafe-and-bar");
  assert.equal(slugify("  --  "), "");
});

test("csvCell quotes and defuses formulas", () => {
  assert.equal(csvCell("a,b"), '"a,b"');
  assert.equal(csvCell('say "hi"'), '"say ""hi"""');
  assert.equal(csvCell("=HYPERLINK(1)"), "'=HYPERLINK(1)");
  assert.equal(csvCell("+234"), "'+234");
  assert.equal(csvCell(null), "");
  assert.equal(csvCell(42), "42");
});

test("toCsv joins rows with CRLF", () => {
  assert.equal(toCsv(["email", "date"], [["a@b.co", "2026-01-01"]]), "email,date\r\na@b.co,2026-01-01\r\n");
});

test("searchTerm strips PostgREST filter syntax", () => {
  assert.equal(searchTerm("ZC-1001,status.eq.x)"), "ZC-1001 status.eq.x");
  assert.equal(searchTerm("  a%b_c  "), "a b c");
  assert.equal(searchTerm(undefined), "");
});

test("splitList", () => {
  assert.deepEqual(splitList("Lagos, Enugu\nLagos,, Abia "), ["Lagos", "Enugu", "Abia"]);
});

test("imageProblem enforces type and 5 MB", () => {
  assert.equal(imageProblem({ type: "image/png", size: 1000 }), null);
  assert.equal(imageProblem({ type: "image/webp", size: 5 * 1024 * 1024 }), null);
  assert.match(imageProblem({ type: "image/png", size: 5 * 1024 * 1024 + 1 })!, /5 MB/);
  assert.match(imageProblem({ type: "image/gif", size: 10 })!, /PNG, JPG or WebP/);
  assert.match(imageProblem({ type: "image/svg+xml", size: 10 })!, /PNG, JPG or WebP/);
});
