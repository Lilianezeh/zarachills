import "server-only";
import { Resend } from "resend";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Emails the owner (ORDER_ALERT_EMAIL) about a form submission. Does nothing, and never throws,
 * when RESEND_API_KEY or ORDER_ALERT_EMAIL is empty, so a missing email setup cannot fail a form.
 */
export async function sendFormAlert(opts: {
  subject: string;
  replyTo?: string;
  fields: [label: string, value: string | null | undefined][];
}): Promise<void> {
  try {
    const key = process.env.RESEND_API_KEY;
    const to = process.env.ORDER_ALERT_EMAIL;
    if (!key || !to) {
      console.warn("RESEND_API_KEY or ORDER_ALERT_EMAIL is empty: form alert email skipped");
      return;
    }
    const rows = opts.fields
      .filter(([, v]) => v)
      .map(
        ([label, value]) =>
          `<tr><td style="padding:4px 12px 4px 0;color:#757575;vertical-align:top">${esc(label)}</td><td style="padding:4px 0;white-space:pre-wrap">${esc(String(value))}</td></tr>`,
      )
      .join("");
    const { error } = await new Resend(key).emails.send({
      from: process.env.EMAIL_FROM || "Zarachills Organic Blends <onboarding@resend.dev>",
      to,
      replyTo: opts.replyTo,
      subject: opts.subject,
      html: `<div style="font-family:Arial,sans-serif;font-size:14px;color:#121212"><h2>${esc(opts.subject)}</h2><table>${rows}</table></div>`,
    });
    if (error) console.error("form alert email failed:", error.message);
  } catch (e) {
    console.error("sendFormAlert:", e);
  }
}
