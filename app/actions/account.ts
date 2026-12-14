"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { type ActionResult, fail, ok } from "@/lib/admin/result";
import { createClient } from "@/lib/supabase/server";

async function currentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => v || null);

const profileSchema = z.object({
  full_name: optional(120),
  phone: z
    .string()
    .trim()
    .max(25)
    .regex(/^[0-9+()\-\s]*$/, "Enter a valid phone number")
    .transform((v) => v || null),
});

export async function updateProfile(input: z.input<typeof profileSchema>): Promise<ActionResult> {
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Please check your details.");
  const { supabase, user } = await currentUser();
  if (!user) return fail("Please sign in again.");
  // RLS: "update own profile" (and it blocks changing is_admin).
  const { error } = await supabase.from("profiles").update(parsed.data).eq("id", user.id);
  if (error) return fail("Could not save your profile. Please try again.");
  revalidatePath("/account");
  return ok();
}

const addressSchema = z.object({
  label: optional(40),
  address: z.string().trim().min(5, "Enter the full address").max(300),
  state: optional(60),
  is_default: z.boolean(),
});

export async function addAddress(input: z.input<typeof addressSchema>): Promise<ActionResult> {
  const parsed = addressSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Please check the address.");
  const { supabase, user } = await currentUser();
  if (!user) return fail("Please sign in again.");

  const { count } = await supabase.from("addresses").select("id", { count: "exact", head: true }).eq("user_id", user.id);
  if ((count ?? 0) >= 10) return fail("You can save up to 10 addresses. Remove one first.");
  // The first address is always the default.
  const makeDefault = parsed.data.is_default || (count ?? 0) === 0;
  if (makeDefault) await supabase.from("addresses").update({ is_default: false }).eq("user_id", user.id);
  const { error } = await supabase.from("addresses").insert({ ...parsed.data, is_default: makeDefault, user_id: user.id });
  if (error) return fail("Could not save the address. Please try again.");
  revalidatePath("/account");
  return ok();
}

export async function setDefaultAddress(id: string): Promise<ActionResult> {
  if (!z.string().uuid().safeParse(id).success) return fail("Invalid address.");
  const { supabase, user } = await currentUser();
  if (!user) return fail("Please sign in again.");
  await supabase.from("addresses").update({ is_default: false }).eq("user_id", user.id);
  const { error } = await supabase.from("addresses").update({ is_default: true }).eq("id", id).eq("user_id", user.id);
  if (error) return fail("Could not update the address.");
  revalidatePath("/account");
  return ok();
}

export async function deleteAddress(id: string): Promise<ActionResult> {
  if (!z.string().uuid().safeParse(id).success) return fail("Invalid address.");
  const { supabase, user } = await currentUser();
  if (!user) return fail("Please sign in again.");
  const { error } = await supabase.from("addresses").delete().eq("id", id).eq("user_id", user.id);
  if (error) return fail("Could not delete the address.");
  revalidatePath("/account");
  return ok();
}
