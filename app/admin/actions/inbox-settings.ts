"use server";

import { z } from "zod";
import { type ActionResult, fail, ok } from "@/lib/admin/result";
import { adminAction } from "@/lib/server/admin-auth";
import { revalidateSite } from "@/lib/server/revalidate";

const TABLES = {
  newsletter: "newsletter_subscribers",
  wholesale: "wholesale_inquiries",
  contact: "contact_messages",
} as const;

export async function setHandled(kind: string, id: string, handled: boolean): Promise<ActionResult> {
  const parsed = z.object({ kind: z.enum(["newsletter", "wholesale", "contact"]), id: z.string().uuid() }).safeParse({ kind, id });
  if (!parsed.success) return fail("Invalid request.");
  return adminAction(async (db) => {
    const { data, error } = await db
      .from(TABLES[parsed.data.kind])
      .update({ handled: !!handled })
      .eq("id", parsed.data.id)
      .select("id");
    if (error) return fail(error.message);
    return data?.length ? ok() : fail("Entry not found.");
  });
}

// ---------- Settings (every column of the single `settings` row) ----------
const trimmed = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => v || null);

const statValue = z.string().trim().min(1, "Every homepage stat needs a value").max(30);

const settingsSchema = z.object({
  home_delivery_fee: z.number().int().min(0).max(1_000_000),
  pickup_address: trimmed(300),
  bank_name: trimmed(100),
  bank_account_number: z
    .string()
    .trim()
    .regex(/^(\d{10})?$/, "Account number must be 10 digits")
    .transform((v) => v || null),
  bank_account_name: trimmed(150),
  whatsapp_number: z
    .string()
    .trim()
    .regex(/^(\d{10,15})?$/, "WhatsApp number: digits only with country code, e.g. 2347065927859")
    .transform((v) => v || null),
  phone: trimmed(30),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(200)
    .refine((v) => v === "" || z.string().email().safeParse(v).success, "Enter a valid email address")
    .transform((v) => v || null),
  delivery_states: z.array(z.string().trim().min(1).max(60)).max(60),
  stats: z.object({
    customers: statValue,
    blends: statValue,
    organic: statValue,
    delivery_hours: statValue,
  }),
});
export type SettingsInput = z.input<typeof settingsSchema>;

export async function saveSettings(input: SettingsInput): Promise<ActionResult> {
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Please check the form.");
  const { stats, ...rest } = parsed.data;
  // Numeric-looking stats are stored as numbers, as in the seed data ({"blends":6}).
  const storedStats = Object.fromEntries(
    Object.entries(stats).map(([k, v]) => [k, /^\d+$/.test(v) ? Number(v) : v]),
  );
  return adminAction(async (db) => {
    const { data, error } = await db.from("settings").update({ ...rest, stats: storedStats }).eq("id", 1).select("id");
    if (error) return fail(error.message);
    if (!data?.length) return fail("Settings row not found.");
    revalidateSite();
    return ok();
  });
}
