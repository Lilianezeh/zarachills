import type { Metadata } from "next";
import CheckoutForm, { type CheckoutSettings } from "@/components/checkout/CheckoutForm";
import { createPublicClient } from "@/lib/supabase/public";

// Business values come from the settings table; refreshed at most every 5 minutes.
export const revalidate = 300;

export const metadata: Metadata = {
  title: { absolute: "Checkout | Zarachills" },
  description:
    "Secure checkout for your Zarachills organic blend order. Pay with card, bank transfer, or cash on delivery.",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const { data, error } = await createPublicClient()
    .from("settings")
    .select("home_delivery_fee, pickup_address, bank_name, bank_account_number, bank_account_name, whatsapp_number")
    .eq("id", 1)
    .single();
  if (error || !data) throw new Error(`checkout settings: ${error?.message ?? "missing"}`);

  return <CheckoutForm settings={data as CheckoutSettings} />;
}
