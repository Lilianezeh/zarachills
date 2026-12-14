import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/content/LegalPage";

export const revalidate = 300;

const description = "The terms that apply when you order from Zarachills Organic Blends.";

export const metadata: Metadata = {
  title: { absolute: "Terms of Service | Zarachills" },
  description,
  alternates: { canonical: "/terms" },
  openGraph: { title: "Terms of Service | Zarachills", description, images: ["/images/og-image.png"] },
};

export default function TermsPage() {
  return (
    <LegalPage
      badge="Legal"
      title="Terms of Service"
      intro="Please read these terms before you order. By using our website or placing an order, you agree to them."
      sections={[
        {
          title: "About these terms",
          body: (
            <p>
              These terms apply to purchases from Zarachills Organic Blends and to your use of this website. They are
              governed by the laws of the Federal Republic of Nigeria.
            </p>
          ),
        },
        {
          title: "Products",
          body: (
            <p>
              Our blends are fresh, organic food products. They are not medicine and are not meant to diagnose, treat or
              cure any condition. If you are pregnant, allergic to any ingredient, on medication or have a medical
              condition, check the ingredients and speak to your doctor first. Product images are for illustration and
              the real product may look slightly different.
            </p>
          ),
        },
        {
          title: "Prices and payment",
          body: (
            <>
              <p>
                All prices are in Nigerian naira (₦). The total is calculated when you place your order and shown at
                checkout, including any delivery fee and promo code discount.
              </p>
              <p>You can pay by card (through Paystack), by bank transfer, or with cash on delivery.</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Card orders are confirmed once Paystack confirms the payment.</li>
                <li>Bank transfer orders are confirmed after we verify your transfer and the proof you upload.</li>
                <li>Cash on delivery orders are paid in cash when the order is delivered.</li>
              </ul>
            </>
          ),
        },
        {
          title: "Promo codes",
          body: (
            <p>
              Promo codes may have a minimum order, an expiry date or a usage limit. We may withdraw a code at any time.
              Codes cannot be exchanged for cash and do not apply to the delivery fee.
            </p>
          ),
        },
        {
          title: "Orders and cancellations",
          body: (
            <p>
              Placing an order is an offer to buy. We may decline or cancel an order, for example if an item is out of
              stock or we cannot deliver to your address, and we will refund anything you have paid. To change or cancel
              an order, contact us as early as possible; once an order has been prepared or dispatched we may not be able
              to cancel it.
            </p>
          ),
        },
        {
          title: "Delivery, returns and refunds",
          body: (
            <p>
              Delivery is described in our <Link href="/shipping" className="text-primary-600 underline">Shipping Info</Link>.
              Because our products are fresh food, we cannot accept returns for change of mind. If an item arrives
              damaged or is not what you ordered, contact us promptly with a photo and we will replace it or refund you.
            </p>
          ),
        },
        {
          title: "Wholesale",
          body: (
            <p>
              Wholesale and distributor enquiries are handled separately. Pricing and terms for partners are agreed in
              writing with our team.
            </p>
          ),
        },
        {
          title: "Using the website",
          body: (
            <p>
              Do not misuse the site, try to access areas you are not allowed to, or submit false information. All
              content, logos and images belong to Zarachills or its licensors and may not be copied without permission.
            </p>
          ),
        },
        {
          title: "Our responsibility",
          body: (
            <p>
              We take care to describe products accurately and deliver on time, but we are not liable for delays caused
              by events outside our control. Nothing in these terms limits your rights under Nigerian consumer law.
            </p>
          ),
        },
        {
          title: "Privacy",
          body: (
            <p>
              How we use your personal data is explained in our{" "}
              <Link href="/privacy" className="text-primary-600 underline">
                Privacy Policy
              </Link>
              .
            </p>
          ),
        },
        {
          title: "Changes and contact",
          body: (
            <p>
              We may update these terms from time to time; the version on this page applies to orders placed after the
              change. Questions? Use our{" "}
              <Link href="/contact" className="text-primary-600 underline">
                contact page
              </Link>
              .
            </p>
          ),
        },
      ]}
    />
  );
}
