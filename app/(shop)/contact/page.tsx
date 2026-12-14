import type { Metadata } from "next";
import ContactForm from "@/components/content/ContactForm";
import {
  CheckIcon,
  ClockIcon,
  MailIcon,
  MapPinIcon,
  MessageCircleIcon,
  PhoneIcon,
  SendIcon,
} from "@/components/icons";
import { getSettings } from "@/lib/data";
import { BUSINESS_HOURS, SOCIAL_LINKS } from "@/lib/site";

export const revalidate = 300;

const description =
  "Get in touch with Zarachills Organic Blends. We are here to help with orders, wholesale, and more.";

export const metadata: Metadata = {
  title: { absolute: "Contact Us | Zarachills" },
  description,
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact Us | Zarachills",
    description,
    images: ["/images/og-image.png"],
  },
};

export default async function ContactPage() {
  const settings = await getSettings();
  const phone = settings?.phone;
  const email = settings?.email;
  const whatsapp = settings?.whatsapp_number;
  const states = settings?.delivery_states ?? [];

  const methods = [
    phone
      ? {
          icon: PhoneIcon,
          label: "Call Us",
          value: phone,
          href: `tel:${phone}`,
        }
      : null,
    email
      ? {
          icon: MailIcon,
          label: "Email Us",
          value: email,
          href: `mailto:${email}`,
        }
      : null,
    whatsapp
      ? {
          icon: MessageCircleIcon,
          label: "WhatsApp",
          value: phone ?? whatsapp,
          href: `https://wa.me/${whatsapp}`,
        }
      : null,
  ].filter((m): m is NonNullable<typeof m> => Boolean(m));

  return (
    <div className="pt-20 min-h-screen">
      <section className="bg-gradient-to-br from-primary-500 to-primary-700 py-16">
        <div className="container-x text-center">
          <span className="badge bg-white/20 text-white mb-4">
            Get in Touch
          </span>
          <h1 className="font-heading text-4xl md:text-6xl font-bold text-white mb-4">
            We&apos;d Love to Hear From You
          </h1>
          <p className="text-white/80 text-lg max-w-2xl mx-auto">
            Questions, feedback, or just want to say hello? Our team is here to
            help.
          </p>
        </div>
      </section>

      <section className="container-x py-12">
        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <h2 className="font-heading text-2xl md:text-3xl font-bold text-stone-800 dark:text-dark-100 mb-6">
              Contact Information
            </h2>
            <div className="space-y-4 mb-8">
              {methods.map((m) => (
                <a
                  key={m.label}
                  href={m.href}
                  target={m.href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  className="card p-5 flex items-center gap-4 group hover:border-primary-200 transition-colors"
                >
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <m.icon className="h-6 w-6 text-primary-500" />
                  </div>
                  <div>
                    <p className="text-sm text-stone-400 dark:text-dark-300">
                      {m.label}
                    </p>
                    <p className="font-medium text-stone-700 dark:text-dark-100 break-all">
                      {m.value}
                    </p>
                  </div>
                </a>
              ))}
            </div>

            <div className="card p-6 mb-8">
              <h3 className="font-heading font-semibold text-stone-700 dark:text-dark-100 mb-4">
                Follow Us
              </h3>
              <div className="space-y-3">
                {SOCIAL_LINKS.map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 rounded-xl hover:bg-primary-50 transition-colors group"
                  >
                    <div>
                      <p className="font-medium text-stone-700 dark:text-dark-100">
                        {s.label}
                      </p>
                      <p className="text-sm text-stone-400 dark:text-dark-300">
                        {s.handle}
                      </p>
                    </div>
                    <SendIcon className="h-4 w-4 text-stone-400 dark:text-dark-300 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" />
                  </a>
                ))}
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center gap-2 mb-4">
                <ClockIcon className="h-5 w-5 text-primary-500" />
                <h3 className="font-heading font-semibold text-stone-700 dark:text-dark-100">
                  Business Hours
                </h3>
              </div>
              <div className="space-y-2 text-sm">
                {BUSINESS_HOURS.map((h) => (
                  <div key={h.days} className="flex justify-between">
                    <span className="text-stone-400 dark:text-dark-300">
                      {h.days}
                    </span>
                    <span className="text-stone-700 dark:text-dark-100 font-medium">
                      {h.hours}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <ContactForm />
        </div>
      </section>

      <section className="section-pad bg-gradient-to-b from-primary-50/30 to-white">
        <div className="container-x">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="badge bg-primary-50 text-primary-600 mb-4">
              Delivery Coverage
            </span>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-stone-800 dark:text-dark-100 mb-4">
              We Deliver Across Nigeria
            </h2>
            <p className="text-stone-400 dark:text-dark-300 text-lg">
              Starting from the Southeast and expanding nationwide. Check if we
              deliver to your area.
            </p>
          </div>
          <div className="max-w-3xl mx-auto">
            <div className="card p-8 mb-8">
              <div className="flex items-center gap-2 mb-6">
                <MapPinIcon className="h-5 w-5 text-primary-500" />
                <h3 className="font-heading font-semibold text-stone-700 dark:text-dark-100">
                  Coverage Areas
                </h3>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {states.map((state) => (
                  <div
                    key={state}
                    className="flex items-center gap-2 p-3 rounded-xl bg-primary-50/50"
                  >
                    <CheckIcon className="h-4 w-4 text-primary-500 shrink-0" />
                    <span className="text-stone-700 dark:text-dark-100 text-sm font-medium">
                      {state}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="card p-8 bg-gradient-to-br from-primary-50 to-secondary-50">
              <div className="text-center">
                <MapPinIcon className="h-12 w-12 text-primary-500 mx-auto mb-4" />
                <h3 className="font-heading text-xl font-bold text-stone-800 dark:text-dark-100 mb-2">
                  Don&apos;t See Your Area?
                </h3>
                <p className="text-stone-400 dark:text-dark-300 mb-6">
                  We&apos;re expanding fast. Contact us and we&apos;ll let you
                  know when we deliver to your location.
                </p>
                {whatsapp && (
                  <a
                    href={`https://wa.me/${whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                  >
                    <MessageCircleIcon className="h-4 w-4" /> Ask on WhatsApp
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
