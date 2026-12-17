import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { Resend } from "resend";
import { formatNaira } from "@/lib/format";
import { type OrderStatus, statusMessage } from "@/lib/order-status";
import { orderConfirmationPath } from "@/lib/server/order-token";

type OrderRow = {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_type: string;
  delivery_address: string | null;
  preferred_date: string | null;
  preferred_time: string | null;
  payment_method: string;
  payment_status: string;
  payment_ref: string | null;
  promo_code: string | null;
  subtotal: number;
  discount: number;
  delivery_fee: number;
  total: number;
  notes: string | null;
};
type ItemRow = { name: string; unit_price: number; quantity: number };

const esc = (s: string | null | undefined) =>
  (s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const PAYMENT_LABEL: Record<string, string> = {
  card: "Card (Paystack)",
  bank: "Bank transfer",
  cod: "Cash on delivery",
};

function itemsTable(items: ItemRow[]) {
  return `<table style="width:100%;border-collapse:collapse;font-size:14px">${items
    .map(
      (i) =>
        `<tr><td style="padding:6px 0">${esc(i.name)} × ${i.quantity}</td><td style="padding:6px 0;text-align:right">${formatNaira(i.unit_price * i.quantity)}</td></tr>`,
    )
    .join("")}</table>`;
}

function totalsBlock(o: OrderRow) {
  const row = (label: string, value: string, bold = false) =>
    `<tr><td style="padding:3px 0;${bold ? "font-weight:700" : ""}">${label}</td><td style="padding:3px 0;text-align:right;${bold ? "font-weight:700" : ""}">${value}</td></tr>`;
  return `<table style="width:100%;border-collapse:collapse;font-size:14px;border-top:1px solid #e5e7eb;margin-top:8px">
    ${row("Subtotal", formatNaira(o.subtotal))}
    ${o.discount > 0 ? row(`Discount${o.promo_code ? ` (${esc(o.promo_code)})` : ""}`, `-${formatNaira(o.discount)}`) : ""}
    ${row("Delivery", o.delivery_fee > 0 ? formatNaira(o.delivery_fee) : "Free")}
    ${row("Total", formatNaira(o.total), true)}
  </table>`;
}

function paymentNote(o: OrderRow): string {
  if (o.payment_method === "card") return "Payment received. Thank you!";
  if (o.payment_method === "bank") return "We will confirm your bank transfer and start processing your order.";
  return "Please pay in cash when your order is delivered.";
}

/**
 * Sends the customer confirmation and the owner alert. Does nothing (and never throws) when
 * RESEND_API_KEY is empty, so a missing email setup cannot fail an order.
 */
export async function sendOrderEmails(admin: SupabaseClient, orderId: string): Promise<void> {
  try {
    const key = process.env.RESEND_API_KEY;
    if (!key) {
      console.warn("RESEND_API_KEY is empty: order emails skipped");
      return;
    }
    const [{ data: order }, { data: items }] = await Promise.all([
      admin.from("orders").select("*").eq("id", orderId).single(),
      admin.from("order_items").select("name, unit_price, quantity").eq("order_id", orderId),
    ]);
    if (!order) return;
    const o = order as OrderRow;
    const lines = (items ?? []) as ItemRow[];

    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");
    const from = process.env.EMAIL_FROM || "Zarachills Organic Blends <onboarding@resend.dev>";
    const resend = new Resend(key);

    const delivery =
      o.delivery_type === "home"
        ? `Home delivery to ${esc(o.delivery_address)}`
        : "Pickup (collect from our store)";
    const when = [o.preferred_date, o.preferred_time].filter(Boolean).map(esc).join(", ");
    const link = `${siteUrl}${orderConfirmationPath(o.id)}`;

    const customerHtml = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#121212">
      <h2 style="color:#2e7d32">Thank you for your order, ${esc(o.customer_name)}!</h2>
      <p>Your order <strong>${esc(o.order_number)}</strong> is confirmed.</p>
      ${itemsTable(lines)}${totalsBlock(o)}
      <p style="font-size:14px"><strong>Delivery:</strong> ${delivery}${when ? `<br><strong>Preferred time:</strong> ${when}` : ""}<br><strong>Payment:</strong> ${esc(PAYMENT_LABEL[o.payment_method] ?? o.payment_method)}. ${paymentNote(o)}</p>
      ${siteUrl ? `<p><a href="${link}" style="color:#2e7d32">View your order</a></p>` : ""}
      <p style="color:#757575;font-size:12px">Zarachills Organic Blends</p></div>`;

    const ownerHtml = `<div style="font-family:Arial,sans-serif;max-width:560px;color:#121212">
      <h2>New order ${esc(o.order_number)}</h2>
      <p><strong>${esc(o.customer_name)}</strong><br>${esc(o.customer_phone)}<br>${esc(o.customer_email)}</p>
      ${itemsTable(lines)}${totalsBlock(o)}
      <p style="font-size:14px"><strong>Delivery:</strong> ${delivery}${when ? `<br><strong>Preferred time:</strong> ${when}` : ""}
      <br><strong>Payment:</strong> ${esc(PAYMENT_LABEL[o.payment_method] ?? o.payment_method)} (${esc(o.payment_status)})${o.payment_ref ? `<br><strong>Reference:</strong> ${esc(o.payment_ref)}` : ""}
      ${o.notes ? `<br><strong>Notes:</strong> ${esc(o.notes)}` : ""}</p></div>`;

    const sends = [
      resend.emails.send({
        from,
        to: o.customer_email,
        subject: `Your Zarachills order ${o.order_number}`,
        html: customerHtml,
      }),
    ];
    const alertTo = process.env.ORDER_ALERT_EMAIL;
    if (alertTo) {
      sends.push(
        resend.emails.send({
          from,
          to: alertTo,
          subject: `New order ${o.order_number} (${formatNaira(o.total)})`,
          html: ownerHtml,
        }),
      );
    }
    const results = await Promise.allSettled(sends);
    for (const r of results) {
      if (r.status === "rejected") console.error("order email failed:", r.reason);
      else if (r.value.error) console.error("order email failed:", r.value.error.message);
    }
  } catch (e) {
    console.error("sendOrderEmails:", e);
  }
}

/** Tells the customer their order status changed. Skips quietly without a Resend key; never throws. */
export async function sendStatusEmail(admin: SupabaseClient, orderId: string): Promise<void> {
  try {
    const key = process.env.RESEND_API_KEY;
    if (!key) return;
    const { data: o } = await admin
      .from("orders")
      .select("order_number, status, customer_name, customer_email, delivery_type")
      .eq("id", orderId)
      .single();
    if (!o) return;

    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");
    const message = statusMessage({ ...o, status: o.status as OrderStatus });
    const { error } = await new Resend(key).emails.send({
      from: process.env.EMAIL_FROM || "Zarachills Organic Blends <onboarding@resend.dev>",
      to: o.customer_email,
      subject: `Update on your Zarachills order ${o.order_number}`,
      html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#121212">
      <h2 style="color:#2e7d32">Order ${esc(o.order_number)}</h2>
      <p>${esc(message)}</p>
      ${siteUrl ? `<p><a href="${siteUrl}/track-order" style="color:#2e7d32">Track your order</a></p>` : ""}
      <p style="color:#757575;font-size:12px">Zarachills Organic Blends</p></div>`,
    });
    if (error) console.error("status email failed:", error.message);
  } catch (e) {
    console.error("sendStatusEmail:", e);
  }
}
