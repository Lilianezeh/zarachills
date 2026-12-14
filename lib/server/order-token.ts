import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Signed token for the order confirmation link. The page is only viewable with
 * /order-confirmation/<order id>?t=<token>, so guessing or enumerating ids shows nothing.
 * Key: ORDER_TOKEN_SECRET, or (if unset) a key derived from the service-role key.
 */
function secret(): string {
  const explicit = process.env.ORDER_TOKEN_SECRET;
  if (explicit) return explicit;
  const base = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base) throw new Error("Set ORDER_TOKEN_SECRET (or SUPABASE_SERVICE_ROLE_KEY) to sign order links");
  return createHmac("sha256", base).update("zarachills-order-token-v1").digest("hex");
}

export function signOrderToken(orderId: string): string {
  return createHmac("sha256", secret()).update(`order:${orderId}`).digest("base64url");
}

export function verifyOrderToken(orderId: string, token: string | null | undefined): boolean {
  if (!token) return false;
  const expected = Buffer.from(signOrderToken(orderId));
  const given = Buffer.from(token);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export function orderConfirmationPath(orderId: string): string {
  return `/order-confirmation/${orderId}?t=${signOrderToken(orderId)}`;
}
