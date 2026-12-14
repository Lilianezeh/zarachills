import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/content/LegalPage";
import { getSettings, getShippingSettings } from "@/lib/data";
import { formatNaira } from "@/lib/format";

export const revalidate = 300;

const description = "Delivery areas, delivery times, fees, pickup and refunds for damaged items at Zarachills.";

export const metadata: Metadata = {
  title: { absolute: "Shipping Info | Zarachills" },
  description,
  alternates: { canonical: "/shipping" },
  openGraph: { title: "Shipping Info | Zarachills", description, images: ["/images/og-image.png"] },
};

export default async function ShippingPage() {
  const [settings, shipping] = await Promise.all([getSettings(), getShippingSettings()]);
  const states = settings?.delivery_states ?? [];

  return (
    <LegalPage
      badge="Delivery"
      title="Shipping Info"
      intro="How we deliver your blends fresh, what it costs, and what to do if something goes wrong."
      sections={[
        {
          title: "Where we deliver",
          body: (
            <>
              <p>We currently deliver to these states:</p>
              {states.length > 0 && (
                <ul className="grid grid-cols-2 gap-2 list-disc pl-6">
                  {states.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              )}
              <p>
                Not on the list? <Link href="/contact" className="text-primary-600 underline">Contact us</Link> and we will
                tell you when we reach your area.
              </p>
            </>
          ),
        },
        {
          title: "Delivery time",
          body: (
            <>
              <p>
                We aim to deliver home orders within <strong>24–48 hours</strong> of your order being confirmed. At
                checkout you can pick a preferred date and one of these time slots: 8:00 AM – 12:00 PM, 12:00 PM – 4:00
                PM, or 4:00 PM – 8:00 PM.
              </p>
              <p>
                We will do our best to match your preferred slot, but it is a preference, not a guarantee. We will contact
                you by phone if we cannot reach you or the address is unclear.
              </p>
            </>
          ),
        },
        {
          title: "Delivery fee",
          body: (
            <p>
              Home delivery costs <strong>{formatNaira(shipping?.home_delivery_fee ?? 0)}</strong> per order. The fee is
              shown in your order summary at checkout before you pay. Pickup is free.
            </p>
          ),
        },
        {
          title: "Pickup",
          body: (
            <p>
              You can choose &quot;Pickup&quot; at checkout and collect your order from our store.
              {shipping?.pickup_address ? (
                <>
                  {" "}Pickup address: <strong>{shipping.pickup_address}</strong>.
                </>
              ) : (
                " We will confirm the pickup address with you when your order is ready."
              )}
            </p>
          ),
        },
        {
          title: "Receiving your order",
          body: (
            <>
              <p>
                Please make sure someone can receive the order at the delivery address. Our blends are fresh, so keep
                them refrigerated on arrival and drink them by the date on the label.
              </p>
              <p>If you chose cash on delivery, please have the exact amount ready.</p>
            </>
          ),
        },
        {
          title: "Damaged or wrong items",
          body: (
            <p>
              If your order arrives damaged, leaking or incorrect, contact us as soon as you can, ideally within 24 hours
              of delivery, with your order number and a photo. We will replace the item or refund you for it.
            </p>
          ),
        },
        {
          title: "Delays",
          body: (
            <p>
              Traffic, weather or other events outside our control can delay deliveries. If your order is late, contact
              us and we will check it for you.
            </p>
          ),
        },
      ]}
    />
  );
}
