import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons";

export type LegalSection = { title: string; body: React.ReactNode };

/** Shared layout for /privacy, /terms and /shipping, in the same style as the About page. */
export default function LegalPage({
  badge,
  title,
  intro,
  sections,
}: {
  badge: string;
  title: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <div className="pt-20 min-h-screen">
      <section className="relative py-24 bg-dark-600 overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          {/* eslint-disable-next-line @next/next/no-img-element -- plain img, same as the About page */}
          <img src="/images/about-hero.png" alt="" className="w-full h-full object-cover" />
        </div>
        <div className="container-x relative z-10 text-center">
          <span className="badge bg-white/20 text-white mb-4">{badge}</span>
          <h1 className="font-heading text-4xl md:text-6xl font-bold text-white mb-6 text-balance">{title}</h1>
          <p className="text-white/70 text-lg max-w-2xl mx-auto">{intro}</p>
        </div>
      </section>

      <section className="section-pad bg-white dark:bg-dark-700">
        <div className="container-x max-w-3xl">
          <div
            role="note"
            className="mb-10 rounded-2xl border border-secondary-300 bg-secondary-50 px-5 py-4 text-sm font-medium text-dark-600"
          >
            Draft – to be reviewed by Zarachills
          </div>
          <div className="space-y-8">
            {sections.map((s, i) => (
              <div key={s.title} className="card p-8">
                <h2 className="font-heading text-xl font-bold text-dark-600 dark:text-dark-100 mb-4">
                  {i + 1}. {s.title}
                </h2>
                <div className="space-y-3 text-dark-600 dark:text-dark-100 leading-relaxed">{s.body}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-br from-primary-500 to-primary-700">
        <div className="container-x text-center">
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-white mb-4 text-balance">
            Questions? We&apos;re here to help.
          </h2>
          <div className="flex flex-wrap gap-4 justify-center mt-8">
            <Link href="/contact" className="btn-secondary text-base">
              Contact Us <ArrowRightIcon className="h-5 w-5" />
            </Link>
            <Link
              href="/shop"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 glass text-white font-semibold rounded-full hover:bg-white/20 transition-all"
            >
              Shop Now
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
