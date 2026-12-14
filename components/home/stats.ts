import type { SiteStats } from "@/lib/types";

/** "15,000+" -> { value: 15000, suffix: "+" }; 6 -> { value: 6, suffix: "" }. */
function parseStat(raw: string | number | undefined, fallbackSuffix = ""): { value: number; suffix: string } | null {
  if (raw === undefined || raw === null || raw === "") return null;
  if (typeof raw === "number") return { value: raw, suffix: fallbackSuffix };
  const match = raw.match(/^\s*([\d,.]+)\s*(.*)$/);
  if (!match) return null;
  const value = Number(match[1].replace(/,/g, ""));
  if (Number.isNaN(value)) return null;
  return { value, suffix: match[2] || fallbackSuffix };
}

/** Homepage stats from settings.stats, in the old site's order and labels. */
export function getHomeStats(stats: SiteStats | null) {
  const rows = [
    { parsed: parseStat(stats?.customers), label: "Happy Customers" },
    { parsed: parseStat(stats?.blends), label: "Signature Blends" },
    { parsed: parseStat(stats?.organic), label: "Organic Ingredients" },
    { parsed: parseStat(stats?.delivery_hours, "h"), label: "Fresh Delivery" },
  ];
  return rows.flatMap((r) => (r.parsed ? [{ ...r.parsed, label: r.label }] : []));
}
