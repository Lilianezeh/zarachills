/* eslint-disable @next/next/no-img-element -- plain img, same as the old site */
import Link from "next/link";
import {
  FacebookIcon,
  InstagramIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  TwitterIcon,
} from "@/components/icons";
import NewsletterForm from "@/components/layout/NewsletterForm";
import { FOOTER_LINKS, SOCIAL_LINKS } from "@/lib/site";
import type { Settings } from "@/lib/types";

const SOCIAL_ICONS = {
  Instagram: InstagramIcon,
  Facebook: FacebookIcon,
  Twitter: TwitterIcon,
} as const;

export default function Footer({ settings }: { settings: Settings | null }) {
  const phone = settings?.phone;
  const email = settings?.email;

  return (
    <footer className="bg-dark-600 text-white pt-20 pb-8 dark:bg-dark-800">
      <div className="container-x">
        <div className="glass-dark rounded-3xl p-6 sm:p-8 md:p-12 mb-12 md:mb-16 grid md:grid-cols-2 gap-6 md:gap-8 items-center">
          <div>
            <h3 className="font-heading text-xl sm:text-2xl md:text-3xl font-bold mb-2">
              Join the Zarachills Tribe
            </h3>
            <p className="text-white/70 text-sm sm:text-base">
              Get exclusive offers, wellness tips, and early access to new blends.
            </p>
          </div>
          <NewsletterForm />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6 sm:gap-8 mb-10 md:mb-12">
          <div className="col-span-2 md:col-span-1 lg:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <img src="/images/logo.png" alt="Zarachills" className="h-12 w-12 object-contain" />
              <span className="font-heading font-bold text-lg text-primary-400">Zarachills</span>
            </Link>
            <p className="text-white/60 text-sm mb-4 max-w-xs">
              Functional nutrition through natural fruit blends. Fuel your body. Transform your lifestyle.
            </p>
            <div className="flex gap-3">
              {SOCIAL_LINKS.map(({ label, url }) => {
                const Icon = SOCIAL_ICONS[label];
                return (
                  <a
                    key={label}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="p-2.5 rounded-full bg-white/10 hover:bg-secondary-500 hover:text-dark-600 transition-all duration-300 hover:-translate-y-1"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {Object.entries(FOOTER_LINKS).map(([title, links]) => (
            <div key={title}>
              <h4 className="font-heading font-semibold text-sm uppercase tracking-wider text-secondary-400 mb-4">
                {title}
              </h4>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.path} className="text-white/60 hover:text-white text-sm transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h4 className="font-heading font-semibold text-sm uppercase tracking-wider text-secondary-400 mb-4">
              Contact
            </h4>
            <ul className="space-y-3">
              {phone && (
                <li className="flex items-start gap-2 text-white/60 text-sm">
                  <PhoneIcon className="h-4 w-4 mt-0.5 text-primary-400 shrink-0" />
                  <a href={`tel:${phone}`} className="hover:text-white">
                    {phone}
                  </a>
                </li>
              )}
              {email && (
                <li className="flex items-start gap-2 text-white/60 text-sm">
                  <MailIcon className="h-4 w-4 mt-0.5 text-primary-400 shrink-0" />
                  <a href={`mailto:${email}`} className="hover:text-white break-all">
                    {email}
                  </a>
                </li>
              )}
              <li className="flex items-start gap-2 text-white/60 text-sm">
                <MapPinIcon className="h-4 w-4 mt-0.5 text-primary-400 shrink-0" />
                <span>Southeast Nigeria</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 md:pt-8 flex flex-col md:flex-row items-center justify-between gap-3 md:gap-4">
          <p className="text-white/40 text-xs sm:text-sm text-center md:text-left">
            © {new Date().getFullYear()} Zarachills Organic Blends. All rights reserved.
          </p>
          <div className="flex flex-wrap justify-center gap-4 sm:gap-6 text-xs sm:text-sm text-white/40">
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
            <Link href="/shipping" className="hover:text-white transition-colors">Shipping Info</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
