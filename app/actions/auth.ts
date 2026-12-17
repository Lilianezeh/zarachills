"use server";

// Customer sign-in, sign-up and reset run here (not in the browser) so they can be rate limited.

import { headers } from "next/headers";
import { z } from "zod";
import { type ActionResult, fail, ok } from "@/lib/admin/result";
import { allowAttempt } from "@/lib/server/rate-limit";
import { SITE_URL, TOO_MANY_ATTEMPTS } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";

const email = z.string().trim().toLowerCase().email("Enter a valid email address.").max(200);

const signInSchema = z.object({ email, password: z.string().min(1).max(200) });
const signUpSchema = z.object({
  email,
  password: z.string().min(8, "Password must be at least 8 characters.").max(200),
  name: z.string().trim().max(120),
});

/** Where the links in Supabase's emails come back to: the site the visitor is on. */
async function callbackUrl(next: string): Promise<string> {
  const origin = (await headers()).get("origin") ?? SITE_URL;
  return `${origin}/auth/callback?next=${encodeURIComponent(next)}`;
}

export async function signIn(input: z.input<typeof signInSchema>): Promise<ActionResult> {
  if (!(await allowAttempt("login"))) return fail(TOO_MANY_ATTEMPTS);
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) return fail("Incorrect email or password.");
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  return error ? fail("Incorrect email or password.") : ok();
}

export async function signUp(input: z.input<typeof signUpSchema>): Promise<ActionResult<{ signedIn: boolean }>> {
  if (!(await allowAttempt("signup"))) return fail(TOO_MANY_ATTEMPTS);
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Please check your details.");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { data: { full_name: parsed.data.name }, emailRedirectTo: await callbackUrl("/account") },
  });
  if (error) return fail(error.message);
  // An empty identities list = the address already has an account.
  if (data.user && data.user.identities?.length === 0) return fail("An account with this email already exists. Sign in instead.");
  // No session = email confirmation is on.
  return ok({ signedIn: !!data.session });
}

export async function requestPasswordReset(address: string): Promise<ActionResult> {
  if (!(await allowAttempt("password-reset"))) return fail(TOO_MANY_ATTEMPTS);
  const parsed = email.safeParse(address);
  if (!parsed.success) return fail("Enter a valid email address.");
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, {
    redirectTo: await callbackUrl("/account?reset=1"),
  });
  return error ? fail(error.message) : ok();
}
