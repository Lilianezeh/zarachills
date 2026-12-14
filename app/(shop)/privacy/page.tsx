import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/content/LegalPage";
import { getSettings } from "@/lib/data";

export const revalidate = 300;

const description = "How Zarachills Organic Blends collects, uses and protects your personal data.";

export const metadata: Metadata = {
  title: { absolute: "Privacy Policy | Zarachills" },
  description,
  alternates: { canonical: "/privacy" },
  openGraph: { title: "Privacy Policy | Zarachills", description, images: ["/images/og-image.png"] },
};

export default async function PrivacyPage() {
  const settings = await getSettings();
  const email = settings?.email;

  return (
    <LegalPage
      badge="Legal"
      title="Privacy Policy"
      intro="We respect your privacy. This page explains what personal data we collect, why, and the rights you have under the Nigeria Data Protection Act 2023 (NDPA)."
      sections={[
        {
          title: "Who we are",
          body: (
            <p>
              Zarachills Organic Blends (&quot;Zarachills&quot;, &quot;we&quot;, &quot;us&quot;) sells organic functional juice
              blends in Nigeria. We are the data controller for the personal data described in this policy.
            </p>
          ),
        },
        {
          title: "What we collect",
          body: (
            <>
              <p>
                <strong>Orders:</strong> your name, phone number, email address, delivery address, preferred delivery
                date and time, order notes, and the items you buy.
              </p>
              <p>
                <strong>Payments:</strong> card payments are handled by Paystack. We never see or store your card
                number, expiry date or CVV. We keep only the payment reference and status. For bank transfers we also
                store the transfer proof image you upload.
              </p>
              <p>
                <strong>Forms:</strong> the details you send us through the contact, wholesale and newsletter forms.
              </p>
              <p>
                <strong>Accounts:</strong> if you create an account, your email address and sign-in details.
              </p>
              <p>
                <strong>Technical data:</strong> basic usage information such as pages visited, device and browser, used
                to keep the site working and to understand how it is used.
              </p>
            </>
          ),
        },
        {
          title: "Why we use your data",
          body: (
            <ul className="list-disc pl-6 space-y-2">
              <li>To process, deliver and confirm your orders (performance of a contract).</li>
              <li>To answer your questions and wholesale enquiries.</li>
              <li>To send order updates by email, SMS or WhatsApp.</li>
              <li>To send newsletters and offers, only if you subscribed. You can unsubscribe at any time.</li>
              <li>To prevent fraud and keep the site secure, and to meet legal obligations.</li>
            </ul>
          ),
        },
        {
          title: "Who we share it with",
          body: (
            <>
              <p>We share data only with service providers that help us run the shop, and only as needed:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Paystack, to process card payments.</li>
                <li>Supabase, which hosts our database and file storage.</li>
                <li>Resend, which sends our transactional emails.</li>
                <li>Netlify, which hosts the website.</li>
                <li>Delivery partners, who receive your name, phone number and address to deliver your order.</li>
              </ul>
              <p>We do not sell your personal data.</p>
            </>
          ),
        },
        {
          title: "Where your data is stored",
          body: (
            <p>
              Some of our providers store data outside Nigeria. Where that happens, we take steps to make sure your data
              is protected as the NDPA requires.
            </p>
          ),
        },
        {
          title: "How long we keep it",
          body: (
            <p>
              We keep order records for as long as needed for accounting, tax and legal reasons. Newsletter details are
              kept until you unsubscribe. Messages and enquiries are kept only as long as needed to deal with them.
            </p>
          ),
        },
        {
          title: "Your rights",
          body: (
            <>
              <p>Under the NDPA 2023 you have the right to:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>know what personal data we hold about you and ask for a copy;</li>
                <li>ask us to correct data that is wrong or incomplete;</li>
                <li>ask us to delete your data, where we have no legal reason to keep it;</li>
                <li>object to, or ask us to restrict, how we use your data, including marketing;</li>
                <li>withdraw consent at any time, without affecting what we did before;</li>
                <li>complain to the Nigeria Data Protection Commission.</li>
              </ul>
            </>
          ),
        },
        {
          title: "Cookies and local storage",
          body: (
            <p>
              We store your cart, wishlist, recently viewed products and light/dark preference in your browser so the
              site works as you expect. We may also use analytics tools to understand site usage.
            </p>
          ),
        },
        {
          title: "Contact us",
          body: (
            <p>
              To use your rights or ask about this policy, use our <Link href="/contact" className="text-primary-600 underline">contact page</Link>
              {email ? (
                <>
                  {" "}or email{" "}
                  <a href={`mailto:${email}`} className="text-primary-600 underline break-all">
                    {email}
                  </a>
                </>
              ) : null}
              .
            </p>
          ),
        },
        {
          title: "Changes to this policy",
          body: <p>We may update this policy from time to time. The latest version is always on this page.</p>,
        },
      ]}
    />
  );
}
