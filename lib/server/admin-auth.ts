import "server-only";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { cache } from "react";
import { redirect } from "next/navigation";
import { type ActionResult, fail } from "@/lib/admin/result";
import { createClient } from "@/lib/supabase/server";

export type AdminState =
  | { status: "anon" }
  | { status: "user"; user: User }
  | { status: "admin"; user: User };

/**
 * Who is calling, checked against Supabase Auth (getUser validates the JWT) and
 * profiles.is_admin. Cached per request, so calling it from the layout, the page and the
 * data helpers costs one round trip.
 */
export const getAdminState = cache(async (): Promise<AdminState> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "anon" };
  const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).maybeSingle();
  return profile?.is_admin === true ? { status: "admin", user } : { status: "user", user };
});

/**
 * Call at the top of EVERY admin page (layouts do not re-run on client navigation, so the
 * layout check alone is not enough). Redirects anon -> /admin/login, non-admin -> /admin/no-access.
 */
export async function requireAdminPage() {
  const state = await getAdminState();
  if (state.status === "anon") redirect("/admin/login");
  if (state.status === "user") redirect("/admin/no-access");
  return { user: state.user, db: await createClient() };
}

/**
 * Wraps the body of an admin server action: verifies is_admin first, then runs `fn` with the
 * caller's own Supabase client (so RLS "admin ..." policies apply as a second lock), and turns
 * thrown errors into { ok: false, message }.
 */
export async function adminAction<T>(fn: (db: SupabaseClient, user: User) => Promise<ActionResult<T>>): Promise<ActionResult<T>> {
  const state = await getAdminState();
  if (state.status !== "admin") return fail("You don't have admin access.");
  try {
    return await fn(await createClient(), state.user);
  } catch (e) {
    console.error("admin action failed:", e);
    return fail(e instanceof Error ? e.message : "Something went wrong.");
  }
}
