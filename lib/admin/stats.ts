/** Overview numbers computed from raw rows (pure, unit-tested). */

export type OrderRow = { total: number; status: string; payment_status: string; created_at: string };
export type SoldItem = { name: string; unit_price: number; quantity: number };
export type DayRevenue = { date: string; label: string; revenue: number; orders: number };

const TZ = "Africa/Lagos";

/** "2026-06-26" for the Lagos calendar day of an instant. */
export function lagosDay(d: Date | string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(
    typeof d === "string" ? new Date(d) : d,
  );
}

/** Revenue counts every order that is not cancelled, failed or refunded. */
export const countsAsRevenue = (o: Pick<OrderRow, "status" | "payment_status">) =>
  o.status !== "cancelled" && o.payment_status !== "failed" && o.payment_status !== "refunded";

export function totalRevenue(orders: OrderRow[]): number {
  return orders.filter(countsAsRevenue).reduce((sum, o) => sum + o.total, 0);
}

/** The 7 Lagos calendar days ending today, oldest first. */
export function last7Days(orders: OrderRow[], now: Date = new Date()): DayRevenue[] {
  const days: DayRevenue[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    days.push({
      date: lagosDay(d),
      label: new Intl.DateTimeFormat("en", { timeZone: TZ, weekday: "short" }).format(d),
      revenue: 0,
      orders: 0,
    });
  }
  const byDate = new Map(days.map((d) => [d.date, d]));
  for (const o of orders) {
    const day = byDate.get(lagosDay(o.created_at));
    if (!day) continue;
    day.orders += 1;
    if (countsAsRevenue(o)) day.revenue += o.total;
  }
  return days;
}

export function topProducts(items: SoldItem[], limit = 5) {
  const by = new Map<string, { name: string; count: number; revenue: number }>();
  for (const it of items) {
    const row = by.get(it.name) ?? { name: it.name, count: 0, revenue: 0 };
    row.count += it.quantity;
    row.revenue += it.unit_price * it.quantity;
    by.set(it.name, row);
  }
  return [...by.values()].sort((a, b) => b.count - a.count || b.revenue - a.revenue).slice(0, limit);
}
