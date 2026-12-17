/** Star ratings from approved reviews (pure, unit-tested). */
export type RatingSummary = { average: number; count: number };

export function summarizeRatings(rows: { product_id: string; rating: number }[]): Map<string, RatingSummary> {
  const totals = new Map<string, { sum: number; count: number }>();
  for (const r of rows) {
    const t = totals.get(r.product_id) ?? { sum: 0, count: 0 };
    t.sum += r.rating;
    t.count += 1;
    totals.set(r.product_id, t);
  }
  return new Map(
    [...totals].map(([id, t]) => [id, { average: Math.round((t.sum / t.count) * 10) / 10, count: t.count }]),
  );
}
