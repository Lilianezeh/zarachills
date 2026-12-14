import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type PromoRule,
  checkPromo,
  computeTotals,
  promoDiscount,
  subtotalOf,
} from "./pricing.ts";

const rule = (over: Partial<PromoRule> = {}): PromoRule => ({
  code: "TEST",
  discount_percent: null,
  discount_amount: null,
  min_order: null,
  max_uses: null,
  used_count: 0,
  expires_at: null,
  active: true,
  ...over,
});

const lines = [
  { unit_price: 3500, quantity: 2 },
  { unit_price: 6000, quantity: 1 },
];

test("subtotal adds unit price x quantity", () => {
  assert.equal(subtotalOf(lines), 13000);
  assert.equal(subtotalOf([]), 0);
});

test("no promo: total = subtotal + delivery", () => {
  assert.deepEqual(computeTotals({ lines, promo: null, deliveryType: "home", homeDeliveryFee: 1500 }), {
    subtotal: 13000,
    discount: 0,
    delivery_fee: 1500,
    total: 14500,
  });
});

test("pickup has no delivery fee", () => {
  const t = computeTotals({ lines, promo: null, deliveryType: "pickup", homeDeliveryFee: 1500 });
  assert.equal(t.delivery_fee, 0);
  assert.equal(t.total, 13000);
});

test("delivery fee comes from settings, not a constant", () => {
  assert.equal(computeTotals({ lines, promo: null, deliveryType: "home", homeDeliveryFee: 2000 }).total, 15000);
});

test("percent promo discounts the subtotal only, not delivery", () => {
  const t = computeTotals({
    lines,
    promo: rule({ discount_percent: 10 }),
    deliveryType: "home",
    homeDeliveryFee: 1500,
  });
  assert.equal(t.discount, 1300);
  assert.equal(t.total, 13000 - 1300 + 1500);
});

test("percent discount rounds to whole naira", () => {
  assert.equal(promoDiscount({ discount_percent: 15, discount_amount: null }, 3333), 500); // 499.95
  assert.equal(Number.isInteger(promoDiscount({ discount_percent: 7, discount_amount: null }, 1001)), true);
});

test("fixed promo takes a fixed amount", () => {
  const t = computeTotals({
    lines,
    promo: rule({ discount_amount: 2000 }),
    deliveryType: "pickup",
    homeDeliveryFee: 1500,
  });
  assert.equal(t.discount, 2000);
  assert.equal(t.total, 11000);
});

test("discount never exceeds the subtotal", () => {
  const t = computeTotals({
    lines: [{ unit_price: 1000, quantity: 1 }],
    promo: rule({ discount_amount: 5000 }),
    deliveryType: "home",
    homeDeliveryFee: 1500,
  });
  assert.equal(t.discount, 1000);
  assert.equal(t.total, 1500);
  assert.equal(promoDiscount({ discount_percent: 100, discount_amount: null }, 800), 800);
});

test("percent wins when both percent and amount are set", () => {
  assert.equal(promoDiscount({ discount_percent: 10, discount_amount: 5000 }, 10000), 1000);
});

test("minimum order: rejected below, accepted at and above", () => {
  const r = rule({ discount_percent: 10, min_order: 10000 });
  const below = checkPromo(r, 9999);
  assert.equal(below.ok, false);
  assert.equal(below.ok === false && below.message, "Minimum order of ₦10,000 required");
  assert.deepEqual(checkPromo(r, 10000), { ok: true });
  assert.deepEqual(checkPromo(r, 25000), { ok: true });
});

test("unknown, inactive, expired and used-up codes are all 'Invalid promo code'", () => {
  const now = new Date("2026-06-01T12:00:00Z");
  const invalid = { ok: false, message: "Invalid promo code" };
  assert.deepEqual(checkPromo(null, 5000, now), invalid);
  assert.deepEqual(checkPromo(rule({ active: false }), 5000, now), invalid);
  assert.deepEqual(checkPromo(rule({ expires_at: "2026-05-31T00:00:00Z" }), 5000, now), invalid);
  assert.deepEqual(checkPromo(rule({ max_uses: 3, used_count: 3 }), 5000, now), invalid);
  assert.deepEqual(checkPromo(rule({ expires_at: "2026-06-02T00:00:00Z", max_uses: 3, used_count: 2 }), 5000, now), {
    ok: true,
  });
});
