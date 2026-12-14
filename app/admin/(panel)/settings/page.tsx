import type { Metadata } from "next";
import SettingsForm from "@/components/admin/SettingsForm";
import { requireAdminPage } from "@/lib/server/admin-auth";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { db } = await requireAdminPage();
  const { data: s, error } = await db.from("settings").select("*").eq("id", 1).maybeSingle();
  if (error) throw new Error(`settings: ${error.message}`);
  if (!s) throw new Error("The settings row (id = 1) is missing. Run the insert at the top of supabase/schema.sql.");
  const stats = (s.stats ?? {}) as Record<string, string | number | undefined>;
  return (
    <SettingsForm
      initial={{
        home_delivery_fee: String(s.home_delivery_fee ?? 0),
        pickup_address: s.pickup_address ?? "",
        bank_name: s.bank_name ?? "",
        bank_account_number: s.bank_account_number ?? "",
        bank_account_name: s.bank_account_name ?? "",
        whatsapp_number: s.whatsapp_number ?? "",
        phone: s.phone ?? "",
        email: s.email ?? "",
        delivery_states: (s.delivery_states ?? []).join("\n"),
        customers: String(stats.customers ?? ""),
        blends: String(stats.blends ?? ""),
        organic: String(stats.organic ?? ""),
        delivery_hours: String(stats.delivery_hours ?? ""),
      }}
    />
  );
}
