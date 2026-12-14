import type { Metadata } from "next";
import WholesaleForm from "@/components/content/WholesaleForm";
import { Building2Icon, CheckIcon, CoffeeIcon, DumbbellIcon, HotelIcon, StoreIcon } from "@/components/icons";

export const revalidate = 300;

const description =
  "Partner with Zarachills for wholesale organic fruit blends. Bulk pricing for gyms, cafes, and retailers.";

export const metadata: Metadata = {
  title: { absolute: "Wholesale | Zarachills" },
  description,
  alternates: { canonical: "/wholesale" },
  openGraph: { title: "Wholesale | Zarachills", description, images: ["/images/og-image.png"] },
};

const PARTNERS = [
  { icon: DumbbellIcon, title: "Gyms", desc: "Offer functional nutrition to your members" },
  { icon: StoreIcon, title: "Supermarkets", desc: "Stock premium organic blends" },
  { icon: CoffeeIcon, title: "Cafés", desc: "Serve health-conscious customers" },
  { icon: HotelIcon, title: "Hotels", desc: "Elevate your wellness offerings" },
];

const BENEFITS = [
  "Competitive wholesale pricing",
  "Marketing support & materials",
  "Dedicated account manager",
  "Flexible ordering & delivery",
  "Product training & education",
  "Exclusive partner promotions",
];

export default function WholesalePage() {
  return (
    <div className="pt-20 min-h-screen">
      <section className="bg-gradient-to-br from-dark-600 to-dark-700 py-16">
        <div className="container-x text-center">
          <span className="badge bg-secondary-500 text-dark-600 mb-4">Partnerships</span>
          <h1 className="font-heading text-4xl md:text-6xl font-bold text-white mb-4">Become a Zarachills Partner</h1>
          <p className="text-white/70 text-lg max-w-2xl mx-auto">
            Join the wellness movement. Partner with Zarachills and bring premium functional nutrition to your customers.
          </p>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-x">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-stone-800 dark:text-dark-100 mb-4">
              Who We Partner With
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {PARTNERS.map((p, i) => (
              <div
                key={p.title}
                className="card p-8 text-center group animate-fade-in-up"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center mx-auto mb-5 group-hover:scale-110 transition-transform">
                  <p.icon className="h-8 w-8 text-primary-500" />
                </div>
                <h3 className="font-heading font-semibold text-lg text-stone-700 dark:text-dark-100 mb-2">{p.title}</h3>
                <p className="text-stone-400 dark:text-dark-300 text-sm">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad bg-gradient-to-b from-primary-50/30 to-white">
        <div className="container-x grid lg:grid-cols-2 gap-12 items-start">
          <div>
            <span className="badge bg-primary-50 text-primary-600 mb-4">Why Partner</span>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-stone-800 dark:text-dark-100 mb-8">
              Benefits of Partnership
            </h2>
            <ul className="space-y-4 mb-8">
              {BENEFITS.map((b) => (
                <li key={b} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckIcon className="h-4 w-4 text-primary-600" />
                  </div>
                  <span className="text-stone-700 dark:text-dark-100 text-lg">{b}</span>
                </li>
              ))}
            </ul>
            <div className="card p-6 bg-gradient-to-br from-primary-500 to-primary-700 text-white">
              <Building2Icon className="h-10 w-10 mb-4" />
              <h3 className="font-heading text-xl font-bold mb-2">Distributor Program</h3>
              <p className="text-white/80 mb-4">
                Interested in becoming a regional distributor? We offer exclusive territories and enhanced support for
                committed partners.
              </p>
              <p className="text-white/60 text-sm">Contact us for distributor pricing and territory availability.</p>
            </div>
          </div>
          <WholesaleForm />
        </div>
      </section>
    </div>
  );
}
