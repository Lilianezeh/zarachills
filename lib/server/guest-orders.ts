import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Attaches guest orders (user_id is null) placed with the same email to the account, so they
 * show under My Orders. Only call with an email Supabase has CONFIRMED: otherwise anyone could
 * sign up with someone else's address and read their orders. Uses the service role because
 * customers cannot update orders under RLS.
 */
export async function linkGuestOrders(userId: string, email: string): Promise<void> {
  const { error } = await createAdminClient()
    .from("orders")
    .update({ user_id: userId })
    .is("user_id", null)
    .eq("customer_email", email.trim().toLowerCase());
  if (error) console.error("linkGuestOrders:", error.message);
}
