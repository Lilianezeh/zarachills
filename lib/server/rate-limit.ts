import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { clientIp } from "@/lib/client-ip";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Attempts allowed per IP address. Nigerian mobile networks share IPs between many customers, so
 * the limits leave room for more than one person.
 */
const LIMITS = {
  order: { max: 10, seconds: 10 * 60 },
  contact: { max: 5, seconds: 10 * 60 },
  wholesale: { max: 5, seconds: 10 * 60 },
  newsletter: { max: 5, seconds: 10 * 60 },
  review: { max: 5, seconds: 60 * 60 },
  track: { max: 10, seconds: 10 * 60 },
  login: { max: 10, seconds: 15 * 60 },
  "admin-login": { max: 10, seconds: 15 * 60 },
  signup: { max: 5, seconds: 60 * 60 },
  "password-reset": { max: 5, seconds: 60 * 60 },
} as const;

/**
 * Counts this attempt and says whether it may go ahead. If the limiter itself is broken (for
 * example phase-5b-extras.sql was not run) it lets the request through and logs the error, so a
 * database problem cannot stop orders.
 */
export async function allowAttempt(form: keyof typeof LIMITS): Promise<boolean> {
  try {
    const ip = clientIp(await headers());
    const hash = createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").update(ip).digest("base64url");
    const { max, seconds } = LIMITS[form];
    const { data, error } = await createAdminClient().rpc("hit_rate_limit", {
      p_key: `${form}:${hash}`,
      p_limit: max,
      p_window_seconds: seconds,
    });
    if (error) throw new Error(error.message);
    return data !== false;
  } catch (e) {
    console.error(`rate limit (${form}) unavailable:`, e);
    return true;
  }
}
