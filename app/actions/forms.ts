"use server";

import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendFormAlert } from "@/lib/server/notify";
import { allowAttempt } from "@/lib/server/rate-limit";
import { TOO_MANY_ATTEMPTS } from "@/lib/site";

export type FormResult = { ok: true; already?: boolean } | { ok: false; message: string };

/**
 * Hidden honeypot field. Real visitors never see or fill it; bots usually do. A filled honeypot
 * gets a normal-looking success reply but nothing is saved or emailed.
 */
const honeypot = z.string().max(500).optional().default("");

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .default("")
    .transform((v) => v || null);

const BUSINESS_TYPES = ["Gym", "Supermarket", "Café", "Hotel", "Distributor", "Other"] as const;

const wholesaleSchema = z.object({
  business_name: z.string().trim().min(1).max(150),
  contact_name: z.string().trim().min(1).max(120),
  email: z.string().trim().toLowerCase().email().max(200),
  phone: optional(30),
  business_type: z
    .union([z.enum(BUSINESS_TYPES), z.literal("")])
    .optional()
    .default("")
    .transform((v) => v || null),
  location: optional(150),
  message: optional(3000),
  website: honeypot,
});

const contactSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().toLowerCase().email().max(200),
  subject: optional(200),
  message: z.string().trim().min(1).max(5000),
  website: honeypot,
});

const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  website: honeypot,
});

const WHOLESALE_ERROR = "Something went wrong. Please try again or call us directly.";
const CONTACT_ERROR = "Something went wrong. Please try again.";

export async function submitWholesale(input: z.input<typeof wholesaleSchema>): Promise<FormResult> {
  if (!(await allowAttempt("wholesale"))) return { ok: false, message: TOO_MANY_ATTEMPTS };
  const parsed = wholesaleSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: WHOLESALE_ERROR };
  const { website, ...data } = parsed.data;
  if (website) return { ok: true };

  const { error } = await createAdminClient().from("wholesale_inquiries").insert(data);
  if (error) {
    console.error("submitWholesale:", error.message);
    return { ok: false, message: WHOLESALE_ERROR };
  }
  await sendFormAlert({
    subject: `Wholesale Inquiry — ${data.business_name}`,
    replyTo: data.email,
    fields: [
      ["Business", data.business_name],
      ["Contact", data.contact_name],
      ["Email", data.email],
      ["Phone", data.phone],
      ["Type", data.business_type],
      ["Location", data.location],
      ["Message", data.message],
    ],
  });
  return { ok: true };
}

export async function submitContact(input: z.input<typeof contactSchema>): Promise<FormResult> {
  if (!(await allowAttempt("contact"))) return { ok: false, message: TOO_MANY_ATTEMPTS };
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: CONTACT_ERROR };
  const { website, ...data } = parsed.data;
  if (website) return { ok: true };

  const { error } = await createAdminClient().from("contact_messages").insert(data);
  if (error) {
    console.error("submitContact:", error.message);
    return { ok: false, message: CONTACT_ERROR };
  }
  await sendFormAlert({
    subject: `Contact message${data.subject ? ` — ${data.subject}` : ` from ${data.name}`}`,
    replyTo: data.email,
    fields: [
      ["Name", data.name],
      ["Email", data.email],
      ["Subject", data.subject],
      ["Message", data.message],
    ],
  });
  return { ok: true };
}

export async function subscribeNewsletter(input: z.input<typeof newsletterSchema>): Promise<FormResult> {
  if (!(await allowAttempt("newsletter"))) return { ok: false, message: TOO_MANY_ATTEMPTS };
  const parsed = newsletterSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Please enter a valid email address." };
  if (parsed.data.website) return { ok: true };

  const { error } = await createAdminClient().from("newsletter_subscribers").insert({ email: parsed.data.email });
  // 23505 = unique violation: this email is already on the list. Not an error for the visitor.
  if (error?.code === "23505") return { ok: true, already: true };
  if (error) {
    console.error("subscribeNewsletter:", error.message);
    return { ok: false, message: "Something went wrong. Please try again." };
  }
  return { ok: true };
}
