import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { DELIVERY_TIME_SLOTS } from "@/lib/site";
import { checkPromo, computeTotals } from "@/lib/pricing";
import { sendOrderEmails } from "@/lib/server/email";
import { signOrderToken } from "@/lib/server/order-token";
import { type PaystackParams, initPaystackPayment } from "@/lib/server/payments";
import { UnavailableItemsError, loadPricedLines } from "@/lib/server/priced-lines";
import { fetchPromo, redeemPromo } from "@/lib/server/promo";

const PROOF_PATH = /^[A-Za-z0-9-]{36}\/[A-Za-z0-9._-]{1,150}$/;

/**
 * Everything the browser may send. There are deliberately NO price, total, discount or
 * delivery-fee fields: those are recomputed on the server. `expected_total` is only used to
 * detect that prices changed since the customer last saw them.
 */
export const orderInputSchema = z
  .object({
    customer_name: z.string().trim().min(2).max(120),
    customer_email: z.string().trim().toLowerCase().email().max(200),
    customer_phone: z.string().trim().min(7).max(25).regex(/^[0-9+()\-\s]+$/, "Invalid phone number"),
    delivery_type: z.enum(["home", "pickup"]),
    delivery_address: z.string().trim().max(500).optional().default(""),
    preferred_date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .optional()
      .or(z.literal("").transform(() => undefined)),
    preferred_time: z.enum(DELIVERY_TIME_SLOTS).optional(),
    notes: z.string().trim().max(1000).optional().default(""),
    payment_method: z.enum(["card", "bank", "cod"]),
    promo_code: z.string().trim().max(40).optional().default(""),
    transfer_reference: z.string().trim().max(100).optional().default(""),
    proof_path: z.string().regex(PROOF_PATH).optional(),
    expected_total: z.number().int().nonnegative().optional(),
    items: z
      .array(
        z.object({
          id: z.string().uuid(),
          type: z.enum(["product", "bundle"]),
          quantity: z.number().int().min(1).max(50),
        }),
      )
      .min(1)
      .max(30),
  })
  .superRefine((v, ctx) => {
    if (v.delivery_type === "home" && !v.delivery_address) {
      ctx.addIssue({ code: "custom", path: ["delivery_address"], message: "Please enter your delivery address" });
    }
    if (v.payment_method === "bank" && !v.proof_path) {
      ctx.addIssue({
        code: "custom",
        path: ["proof_path"],
        message: "Please upload your transfer screenshot before placing the order",
      });
    }
  });

export type OrderInput = z.infer<typeof orderInputSchema>;

export class OrderError extends Error {
  constructor(
    message: string,
    public status: number,
    public extra: Record<string, unknown> = {},
  ) {
    super(message);
  }
}

export type CreatedOrder = {
  order_id: string;
  order_number: string;
  token: string;
  total: number;
  payment_method: OrderInput["payment_method"];
  /** Card orders: parameters for the Paystack popup. */
  paystack: PaystackParams | null;
  /** Bank orders: link to the uploaded proof, for the WhatsApp message. */
  proof_url: string | null;
  whatsapp_number: string | null;
};

const PROOF_MAX_BYTES = 10 * 1024 * 1024;
const PROOF_MIME = ["image/jpeg", "image/png", "image/webp"];

/** The browser uploads the proof directly, so re-check the stored file's type and size here. */
async function assertProofIsValid(admin: SupabaseClient, path: string): Promise<void> {
  const [folder, name] = path.split("/");
  const { data, error } = await admin.storage.from("payment-proofs").list(folder, { search: name, limit: 5 });
  const file = data?.find((f) => f.name === name);
  if (error || !file) throw new OrderError("We could not find your transfer proof. Please upload it again.", 400);
  const meta = (file.metadata ?? {}) as { size?: number; mimetype?: string };
  if (!meta.mimetype || !PROOF_MIME.includes(meta.mimetype) || (meta.size ?? 0) > PROOF_MAX_BYTES) {
    await admin.storage.from("payment-proofs").remove([path]);
    throw new OrderError("Please choose a JPG, PNG, or WebP image under 10 MB", 400);
  }
}

const PROOF_LINK_SECONDS = 60 * 60 * 24 * 14;

/** Validates, prices from the database, inserts the order with the service role. */
export async function createOrder(admin: SupabaseClient, input: OrderInput): Promise<CreatedOrder> {
  const { data: settings, error: settingsError } = await admin
    .from("settings")
    .select("home_delivery_fee, whatsapp_number")
    .eq("id", 1)
    .single();
  if (settingsError || !settings) throw new Error(`settings: ${settingsError?.message ?? "missing"}`);

  let lines;
  try {
    lines = await loadPricedLines(admin, input.items);
  } catch (e) {
    if (e instanceof UnavailableItemsError) throw new OrderError(e.message, 409, { code: "unavailable" });
    throw e;
  }

  // Promo: re-checked here against the database, including the minimum-order rule.
  const promoRule = input.promo_code ? await fetchPromo(admin, input.promo_code) : null;
  let promo = null;
  if (input.promo_code) {
    const subtotal = lines.reduce((s, l) => s + l.unit_price * l.quantity, 0);
    const check = checkPromo(promoRule, subtotal);
    if (!check.ok || !promoRule) throw new OrderError(check.ok ? "Invalid promo code" : check.message, 400, { code: "promo" });
    promo = promoRule;
  }

  const totals = computeTotals({
    lines,
    promo,
    deliveryType: input.delivery_type,
    homeDeliveryFee: settings.home_delivery_fee,
  });

  if (input.expected_total !== undefined && input.expected_total !== totals.total) {
    throw new OrderError("Some prices have changed. Please review your order and try again.", 409, {
      code: "price_changed",
      total: totals.total,
      items: lines.map((l) => ({ id: l.id, price: l.unit_price, name: l.name })),
    });
  }

  let proofUrl: string | null = null;
  if (input.payment_method === "bank" && input.proof_path) {
    await assertProofIsValid(admin, input.proof_path);
    // Signed link (the bucket is private).
    const { data, error } = await admin.storage.from("payment-proofs").createSignedUrl(input.proof_path, PROOF_LINK_SECONDS);
    if (error || !data) throw new OrderError("We could not find your transfer proof. Please upload it again.", 400);
    proofUrl = data.signedUrl;
  }

  const { data: order, error: orderError } = await admin
    .from("orders")
    .insert({
      customer_name: input.customer_name,
      customer_email: input.customer_email,
      customer_phone: input.customer_phone,
      delivery_type: input.delivery_type,
      delivery_address: input.delivery_type === "home" ? input.delivery_address : null,
      preferred_date: input.preferred_date ?? null,
      preferred_time: input.preferred_time ?? null,
      payment_method: input.payment_method,
      payment_status: "awaiting_payment",
      payment_ref: input.payment_method === "bank" ? input.transfer_reference || null : null,
      proof_path: input.payment_method === "bank" ? input.proof_path ?? null : null,
      promo_code: promo?.code ?? null,
      subtotal: totals.subtotal,
      discount: totals.discount,
      delivery_fee: totals.delivery_fee,
      total: totals.total,
      status: "pending",
      notes: input.notes || null,
    })
    .select("id, order_number, customer_email, total")
    .single();
  if (orderError || !order) throw new Error(`orders insert: ${orderError?.message ?? "no row"}`);

  const { error: itemsError } = await admin.from("order_items").insert(
    lines.map((l) => ({
      order_id: order.id,
      product_id: l.product_id,
      bundle_id: l.bundle_id,
      name: l.name,
      unit_price: l.unit_price,
      quantity: l.quantity,
    })),
  );
  if (itemsError) {
    await admin.from("orders").delete().eq("id", order.id);
    throw new Error(`order_items insert: ${itemsError.message}`);
  }

  if (promo) await redeemPromo(admin, promo.code, promo.used_count);

  let paystack: PaystackParams | null = null;
  if (input.payment_method === "card") {
    paystack = await initPaystackPayment(admin, order);
  } else {
    // Card orders get their emails once payment is confirmed.
    await sendOrderEmails(admin, order.id);
  }

  return {
    order_id: order.id,
    order_number: order.order_number,
    token: signOrderToken(order.id),
    total: order.total,
    payment_method: input.payment_method,
    paystack,
    proof_url: proofUrl,
    whatsapp_number: settings.whatsapp_number,
  };
}
