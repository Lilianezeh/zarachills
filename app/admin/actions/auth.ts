"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { allowAttempt } from "@/lib/server/rate-limit";
import { TOO_MANY_ATTEMPTS } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  password: z.string().min(1).max(200),
});

export type LoginState = { error?: string } | undefined;

/** Email + password sign-in for /admin/login. Whether the user is an admin is checked afterwards, server-side. */
export async function adminLogin(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!(await allowAttempt("admin-login"))) return { error: TOO_MANY_ATTEMPTS };
  const parsed = schema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: "Enter your email and password." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: "Incorrect email or password. Please try again." };
  redirect("/admin");
}

export async function adminLogout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
