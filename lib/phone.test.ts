import assert from "node:assert/strict";
import { test } from "node:test";
import { samePhone, toIntlPhone } from "./phone.ts";

test("Nigerian numbers in any common format become 234XXXXXXXXXX", () => {
  for (const raw of ["08031234567", "8031234567", "2348031234567", "+234 803 123 4567", "+234 (0) 803-123-4567", "002348031234567"]) {
    assert.equal(toIntlPhone(raw), "2348031234567", raw);
  }
});

test("other international numbers keep their country code; junk is rejected", () => {
  assert.equal(toIntlPhone("+44 20 7946 0958"), "442079460958");
  assert.equal(toIntlPhone("1234567"), null);
  assert.equal(toIntlPhone("abc"), null);
  assert.equal(toIntlPhone(""), null);
});

test("samePhone compares across formats and never matches empty input", () => {
  assert.ok(samePhone("0803 123 4567", "+2348031234567"));
  assert.ok(samePhone("042-123456", "042123456"));
  assert.ok(!samePhone("08031234567", "08031234568"));
  assert.ok(!samePhone("", ""));
  assert.ok(!samePhone("---", "+++"));
});
