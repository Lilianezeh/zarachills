import { createClient } from "@supabase/supabase-js";

/**
 * Cookie-less anon Supabase client for public catalogue reads (RLS applies).
 * Using it keeps pages static/ISR-able because it never touches cookies().
 */
export function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
