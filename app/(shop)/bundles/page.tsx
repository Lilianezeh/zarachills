import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons";
import BundleCard from "@/components/product/BundleCard";
import { getBundlesWithItems } from "@/lib/data";

export const revalidate = 300;

const description =
  "Curated fitness bundles of Zarachills organic fruit blends. Save up to 25% on packs for weight loss, muscle gain, wellness and athletes.";

export const metadata: Metadata = {
  title: { absolute: "Fitness Bundles | Zarachills" },
  description,
  alternates: { canonical: "/bundles" },
  openGraph: { title: "Fitness Bundles | Zarachills", description, images: ["/images/og-image.png"] },
};

export default async function BundlesPage() {
  const bundles = await getBundlesWithItems();

  return (
    <div className="pt-20 min-h-screen">
      <section className="bg-gradient-to-br from-dark-600 to-dark-700 py-16">
        <div className="container-x text-center">
          <span className="badge bg-secondary-500 text-dark-600 dark:text-dark-100 mb-4">Save Up to 25%</span>
          <h1 className="font-heading text-4xl md:text-6xl font-bold text-white mb-4">Fitness Bundles</h1>
          <p className="text-white/70 text-lg max-w-2xl mx-auto">
            Curated packs of our signature blends, designed to work together for your specific fitness goals. Better
            results, better value.
          </p>
        </div>
      </section>

      <section className="container-x py-12">
        <div className="grid md:grid-cols-2 gap-8">
          {bundles.length === 0 && (
            <p className="text-dark-200 text-lg text-center py-20 md:col-span-2">No bundles available right now. Check back soon.</p>
          )}
          {bundles.map((bundle, i) => (
            <BundleCard key={bundle.id} bundle={bundle} index={i} />
          ))}
        </div>

        <div className="text-center mt-16 card p-12 bg-gradient-to-br from-primary-50 to-secondary-50">
          <h2 className="font-heading text-2xl md:text-3xl font-bold text-dark-600 dark:text-dark-100 mb-4">
            Not Sure Which Bundle is Right?
          </h2>
          <p className="text-dark-200 dark:text-dark-300 mb-6 max-w-xl mx-auto">
            Take our 60-second quiz and we&apos;ll recommend the perfect bundle for your goals.
          </p>
          <Link href="/find-blend" className="btn-primary">
            Find Your Blend <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
