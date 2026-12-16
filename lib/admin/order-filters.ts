/** Date-range filter shared by the admin orders list and its CSV export (pure, unit-tested). */

/** A valid YYYY-MM-DD calendar date, or undefined. */
export function dateParam(raw: string | null | undefined): string | undefined {
  if (!raw || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) return undefined;
  const d = new Date(`${raw}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === raw ? raw : undefined;
}

/** created_at bounds for whole Lagos days (UTC+1, no daylight saving), end date included. */
export function dayRange(from: string | undefined, to: string | undefined): { gte?: string; lt?: string } {
  const [a, b] = from && to && from > to ? [to, from] : [from, to];
  const midnight = (day: string, plusDays = 0) =>
    new Date(Date.parse(`${day}T00:00:00+01:00`) + plusDays * 86_400_000).toISOString();
  return { gte: a ? midnight(a) : undefined, lt: b ? midnight(b, 1) : undefined };
}
