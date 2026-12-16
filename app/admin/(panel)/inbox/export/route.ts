import { toCsv } from "@/lib/admin/text";
import { getAdminState } from "@/lib/server/admin-auth";
import { fetchAll } from "@/lib/server/fetch-all";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** GET /admin/inbox/export: newsletter subscribers as CSV. Admins only (checked here, not just by the proxy). */
export async function GET() {
  const state = await getAdminState();
  if (state.status !== "admin") {
    return new Response("Forbidden", { status: state.status === "anon" ? 401 : 403, headers: { "Cache-Control": "no-store" } });
  }
  const db = await createClient();
  const rows = await fetchAll<{ email: string; handled: boolean; created_at: string }>((from, to) =>
    db.from("newsletter_subscribers").select("email, handled, created_at").order("created_at", { ascending: false }).order("id").range(from, to),
  );
  const csv = toCsv(
    ["Email", "Subscribed at", "Handled"],
    rows.map((r) => [r.email, r.created_at, r.handled ? "yes" : "no"]),
  );
  const stamp = new Date().toISOString().slice(0, 10);
  return new Response(`﻿${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="newsletter-subscribers-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
