import assert from "node:assert/strict";
import { test } from "node:test";
import { last7Days, lagosDay, topProducts, totalRevenue } from "./stats.ts";

const o = (total: number, status = "pending", payment_status = "paid", created_at = "2026-06-26T10:00:00Z") => ({
  total,
  status,
  payment_status,
  created_at,
});

test("revenue skips cancelled, failed and refunded orders", () => {
  const orders = [o(1000), o(2000, "delivered"), o(500, "cancelled"), o(700, "pending", "failed"), o(900, "pending", "refunded")];
  assert.equal(totalRevenue(orders), 3000);
});

test("lagosDay uses Lagos time (UTC+1)", () => {
  assert.equal(lagosDay("2026-06-26T23:30:00Z"), "2026-06-27");
  assert.equal(lagosDay("2026-06-26T22:59:00Z"), "2026-06-26");
});

test("last7Days returns 7 days oldest first and buckets orders", () => {
  const now = new Date("2026-06-26T12:00:00Z");
  const days = last7Days(
    [o(1000, "pending", "paid", "2026-06-26T08:00:00Z"), o(500, "cancelled", "paid", "2026-06-26T09:00:00Z"), o(300, "pending", "paid", "2026-06-20T09:00:00Z"), o(999, "pending", "paid", "2026-05-01T09:00:00Z")],
    now,
  );
  assert.equal(days.length, 7);
  assert.equal(days[6].date, "2026-06-26");
  assert.equal(days[0].date, "2026-06-20");
  assert.equal(days[6].revenue, 1000);
  assert.equal(days[6].orders, 2); // cancelled still counts as an order
  assert.equal(days[0].revenue, 300);
  assert.equal(days.reduce((s, d) => s + d.orders, 0), 3);
});

test("topProducts sorts by units and caps the list", () => {
  const items = [
    { name: "Slim Rush", unit_price: 3500, quantity: 2 },
    { name: "Mass Up", unit_price: 3500, quantity: 5 },
    { name: "Slim Rush", unit_price: 3500, quantity: 4 },
  ];
  assert.deepEqual(topProducts(items, 1), [{ name: "Slim Rush", count: 6, revenue: 21000 }]);
  assert.equal(topProducts(items)[1].name, "Mass Up");
});
