import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { clientIp } from "@/lib/client-ip";
import { createMemoryLimiter } from "@/lib/memory-limit";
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

const hitMemory = createMemoryLimiter();

/**
 * Counts this attempt and says whether it may go ahead. It is counted in this process first and
 * then in the database (shared by all server instances). If the database call fails (network, or
 * phase-5b-extras.sql not run) the in-process count still limits, and orders keep working.
 */
export async function allowAttempt(form: keyof typeof LIMITS): Promise<boolean> {
  try {
    const ip = clientIp(await headers());
    const hash = createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").update(ip).digest("base64url");
    const { max, seconds } = LIMITS[form];
    const key = `${form}:${hash}`;
    if (!hitMemory(key, max, seconds)) return false;
    const { data, error } = await createAdminClient().rpc("hit_rate_limit", {
      p_key: key,
      p_limit: max,
      p_window_seconds: seconds,
    });
    if (error) throw new Error(error.message);
    return data !== false;
  } catch (e) {
    console.error(`rate limit (${form}): database count failed, using this server's own count:`, e);
    return true;
  }
}
