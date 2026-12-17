import type { Metadata } from "next";
import TrackOrderForm from "@/components/checkout/TrackOrderForm";

export const metadata: Metadata = {
  title: { absolute: "Track Order | Zarachills" },
  description: "Check the status of your Zarachills order with your order number and phone number.",
  alternates: { canonical: "/track-order" },
};

export default function TrackOrderPage() {
  return (
    <div className="pt-20 min-h-screen container-x py-12 max-w-2xl">
      <div className="text-center mb-10">
        <h1 className="font-heading text-3xl md:text-4xl font-bold text-dark-600 dark:text-white mb-3">Track Your Order</h1>
        <p className="text-dark-200 text-lg">Enter your order number and the phone number you used at checkout.</p>
      </div>
      <TrackOrderForm />
    </div>
  );
}
