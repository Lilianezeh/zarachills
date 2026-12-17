import SiteImage from "@/components/SiteImage";
import type { Metadata } from "next";
import Link from "next/link";
import CountUp from "@/components/home/CountUp";
import ExperienceVideo from "@/components/home/ExperienceVideo";
import { getHomeStats } from "@/components/home/stats";
import {
  ArrowRightIcon,
  AwardIcon,
  ChevronRightIcon,
  DropletsIcon,
  FlameIcon,
  HeartPulseIcon,
  LeafIcon,
  QuoteIcon,
  ShieldCheckIcon,
  SparklesIcon,
  StarIcon,
  TrendingUpIcon,
  TruckIcon,
  ZapIcon,
} from "@/components/icons";
import AddBundleButton from "@/components/product/AddBundleButton";
import ProductCard from "@/components/product/ProductCard";
import { getBundles, getFeaturedBlends, getSettings } from "@/lib/data";
import { formatNaira } from "@/lib/format";
import { GOALS } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title: { absolute: "Zarachills Organic Blends — Fuel Your Body. Transform Your Lifestyle." },
  description:
    "Premium organic fruit blends for fitness, recovery, energy, and wellness. Not just juice — functional nutrition in every bottle.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Zarachills Organic Blends — Fuel Your Body. Transform Your Lifestyle.",
    description:
      "Premium organic fruit blends for fitness, recovery, energy, and wellness. Not just juice — functional nutrition in every bottle.",
    images: ["/images/og-image.png"],
    type: "website",
  },
};

const GOAL_ICONS = {
  "fat-loss": FlameIcon,
  "weight-gain": TrendingUpIcon,
  energy: ZapIcon,
  recovery: HeartPulseIcon,
  hydration: DropletsIcon,
  wellness: SparklesIcon,
} as const;

const WHY_CARDS = [
  {
    icon: LeafIcon,
    title: "100% Organic",
    desc: "No artificial flavors, preservatives, or added sugars. Just pure fruit nutrition.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Lab-Tested",
    desc: "Every batch is tested for quality, purity, and nutritional content.",
  },
  {
    icon: AwardIcon,
    title: "Award-Winning",
    desc: "Recognized for excellence in functional nutrition across Nigeria.",
  },
  {
    icon: TruckIcon,
    title: "Fast Delivery",
    desc: "Fresh blends delivered to your door across Southeast Nigeria.",
  },
];

const TESTIMONIALS = [
  {
    name: "Chidinma O.",
    role: "Marathon Runner, Enugu",
    text: "VoltActive has completely changed my training. I no longer hit that mid-run wall. The energy is clean and sustained — no jitters, no crash.",
    rating: 5,
    image: "/images/testimonials/chidinma.jpg",
  },
  {
    name: "Emeka N.",
    role: "Bodybuilder, Onitsha",
    text: "Mass Up helped me gain 5kg of lean muscle in 3 months. The taste is incredible and I love that it's all natural. No artificial junk.",
    rating: 5,
    image: "/images/testimonials/emeka.jpg",
  },
  {
    name: "Amara I.",
    role: "Yoga Instructor, Owerri",
    text: "VivaSkin has given me a glow I didn't think was possible from a drink. My skin looks healthier and I feel more balanced overall.",
    rating: 5,
    image: "/images/testimonials/amara.jpg",
  },
];

export default async function Home() {
  const [settings, products, bundles] = await Promise.all([
    getSettings(),
    getFeaturedBlends(),
    getBundles(2),
  ]);
  const stats = getHomeStats(settings?.stats ?? null);

  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="relative min-h-screen flex items-center pt-20">
        <div className="absolute inset-0">
          <SiteImage src="/images/hero.webp" alt="Athlete lifestyle" fill sizes="100vw" quality={60} loading="eager" fetchPriority="high" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-dark-600/90 via-dark-600/70 to-dark-600/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-dark-600/80 via-transparent to-transparent" />
        </div>
        <div className="container-x relative z-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 glass-dark rounded-full px-4 py-2 mb-6 animate-fade-in-down">
              <SparklesIcon className="h-4 w-4 text-secondary-400" />
              <span className="text-sm text-white/90 font-medium">Functional Nutrition. Naturally Crafted.</span>
            </div>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-7xl font-bold text-white leading-tight sm:leading-none mb-6 animate-fade-in-up text-balance">
              Fuel Your Body.
              <br />
              <span className="bg-gradient-to-r from-secondary-400 to-accent-500 bg-clip-text text-transparent">
                Transform Your Lifestyle.
              </span>
            </h1>
            <p className="text-lg text-white/80 mb-8 max-w-xl animate-fade-in-up animate-delay-200">
              Premium organic fruit blends engineered for fitness, recovery, and wellness. Not just juice —
              functional nutrition in every bottle.
            </p>
            <div className="flex flex-wrap gap-4 animate-fade-in-up animate-delay-300">
              <Link href="/shop" className="btn-primary text-base">
                Shop Now
                <ArrowRightIcon className="h-5 w-5" />
              </Link>
              <Link
                href="/find-blend"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 glass text-white font-semibold rounded-full hover:bg-white/20 transition-all duration-300"
              >
                Find Your Blend
              </Link>
            </div>
          </div>
        </div>
        {/* Old site: the bounce keyframes replaced -translate-x-1/2 (Tailwind v3 shares `transform`), so the
            indicator sat 12px right of centre. Tailwind v4 keeps them separate, so the class is dropped to match. */}
        <div className="absolute bottom-8 left-1/2 animate-bounce-slow">
          <div className="w-6 h-10 rounded-full border-2 border-white/40 flex items-start justify-center p-1.5">
            <div className="w-1 h-2 rounded-full bg-white/60" />
          </div>
        </div>
      </section>

      {/* Goal chips */}
      <section className="bg-dark-600 py-6">
        <div className="container-x">
          <div className="flex items-center gap-4 overflow-x-auto scrollbar-hide">
            {GOALS.map((goal) => {
              const Icon = GOAL_ICONS[goal.id];
              return (
                <Link
                  key={goal.id}
                  href={`/shop?goal=${goal.id}`}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-all whitespace-nowrap group"
                >
                  <Icon className="h-4 w-4 text-secondary-400 group-hover:scale-110 transition-transform" />
                  <span className="text-sm text-white/80 font-medium">{goal.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Zarachills */}
      <section className="section-pad bg-white dark:bg-dark-700">
        <div className="container-x">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="badge bg-primary-50 dark:bg-primary-500/20 text-primary-600 dark:text-primary-400 mb-4">
              Why Zarachills
            </span>
            <h2 className="font-heading text-3xl md:text-5xl font-bold text-dark-600 dark:text-dark-100 mb-4 text-balance">
              Not Just Juice.
              <span className="heading-gradient"> Functional Nutrition.</span>
            </h2>
            <p className="text-dark-200 dark:text-dark-300 text-lg">
              Every blend is engineered with purpose — targeting specific fitness goals through nature&apos;s most
              potent ingredients.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_CARDS.map((card, i) => (
              <div
                key={card.title}
                className="card p-8 text-center group hover:border-primary-200 animate-fade-in-up"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center mx-auto mb-5 group-hover:scale-110 transition-transform duration-300">
                  <card.icon className="h-8 w-8 text-primary-500" />
                </div>
                <h3 className="font-heading font-semibold text-lg text-dark-600 mb-2">{card.title}</h3>
                <p className="text-dark-200 text-sm">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The Zarachills Experience */}
      <section className="relative bg-dark-600 overflow-hidden">
        <div className="absolute inset-0">
          <ExperienceVideo />
          <div className="absolute inset-0 bg-gradient-to-r from-dark-600/85 via-dark-600/50 to-dark-600/85" />
          <div className="absolute inset-0 bg-gradient-to-t from-dark-600/70 via-transparent to-dark-600/70" />
        </div>
        <div className="container-x relative z-10 py-24 md:py-32">
          <div className="max-w-2xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 glass-dark rounded-full px-4 py-2 mb-6 animate-fade-in-down">
              <SparklesIcon className="h-4 w-4 text-secondary-400" />
              <span className="text-sm text-white/90 font-medium tracking-wide">The Zarachills Experience</span>
            </div>
            <h2 className="font-heading text-3xl md:text-5xl lg:text-6xl font-bold text-white leading-tight md:leading-none mb-6 text-balance animate-fade-in-up">
              Pure Nutrition,
              <span className="bg-gradient-to-r from-secondary-400 to-accent-500 bg-clip-text text-transparent">
                {" "}
                Beautifully Crafted
              </span>
            </h2>
            <p className="text-lg text-white/80 mb-10 max-w-xl mx-auto animate-fade-in-up animate-delay-200">
              From hand-picked organic fruits to the final blend — witness the craft behind every bottle of
              functional nutrition.
            </p>
            <div className="flex flex-wrap gap-4 justify-center animate-fade-in-up animate-delay-300">
              <Link href="/shop" className="btn-primary text-base">
                Explore Blends
                <ArrowRightIcon className="h-5 w-5" />
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 glass text-white font-semibold rounded-full hover:bg-white/20 transition-all duration-300"
              >
                Our Story
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured blends */}
      <section className="section-pad bg-gradient-to-b from-white to-primary-50/30 dark:from-dark-700 dark:to-dark-600">
        <div className="container-x">
          <div className="flex items-end justify-between mb-12">
            <div>
              <span className="badge bg-secondary-100 dark:bg-secondary-500/20 text-secondary-700 dark:text-secondary-400 mb-4">
                Featured
              </span>
              <h2 className="font-heading text-3xl md:text-5xl font-bold text-dark-600 dark:text-dark-100 text-balance">
                Signature Blends
              </h2>
            </div>
            <Link
              href="/shop"
              className="hidden md:flex items-center gap-2 text-primary-600 font-semibold hover:gap-3 transition-all"
            >
              View All
              <ArrowRightIcon className="h-5 w-5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <Link href="/shop" className="md:hidden btn-outline w-full mt-8">
            View All Products
            <ArrowRightIcon className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Stats */}
      {stats.length > 0 && (
        <section className="bg-dark-600 py-20">
          <div className="container-x">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="font-heading text-4xl md:text-6xl font-bold text-secondary-400 mb-2">
                    <CountUp value={stat.value} suffix={stat.suffix} />
                  </div>
                  <p className="text-white/60 text-sm uppercase tracking-wider">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials */}
      <section className="section-pad bg-white dark:bg-dark-700">
        <div className="container-x">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="badge bg-secondary-100 dark:bg-secondary-500/20 text-secondary-700 dark:text-secondary-400 mb-4">
              Testimonials
            </span>
            <h2 className="font-heading text-3xl md:text-5xl font-bold text-dark-600 dark:text-dark-100 text-balance">
              Loved by Thousands
            </h2>
            <p className="text-dark-200 dark:text-dark-300 text-lg mt-4">
              Real stories from real customers who transformed their lives with Zarachills.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <div key={t.name} className="card p-8 animate-fade-in-up" style={{ animationDelay: `${i * 0.15}s` }}>
                <QuoteIcon className="h-10 w-10 text-primary-200 mb-4" />
                <div className="flex items-center gap-1 mb-4">
                  {Array.from({ length: t.rating }, (_, k) => (
                    <StarIcon key={k} className="h-4 w-4 fill-secondary-500 text-secondary-500" />
                  ))}
                </div>
                <p className="text-dark-600 dark:text-dark-200 mb-6 leading-relaxed">&quot;{t.text}&quot;</p>
                <div className="flex items-center gap-3">
                  <SiteImage src={t.image} alt="" width={48} height={48} className="w-12 h-12 rounded-full object-cover" />
                  <div>
                    <p className="font-heading font-semibold text-dark-600">{t.name}</p>
                    <p className="text-sm text-dark-200">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Fitness bundles */}
      {bundles.length > 0 && (
        <section className="section-pad bg-gradient-to-b from-primary-50/30 to-white dark:from-dark-600 dark:to-dark-700">
          <div className="container-x">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="badge bg-accent-100 dark:bg-accent-500/20 text-accent-700 dark:text-accent-400 mb-4">
                Save More
              </span>
              <h2 className="font-heading text-3xl md:text-5xl font-bold text-dark-600 dark:text-dark-100 text-balance">
                Fitness Bundles
              </h2>
              <p className="text-dark-200 dark:text-dark-300 text-lg mt-4">
                Curated packs designed for your goals. Save up to 25%.
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              {bundles.map((bundle) => {
                const compare = bundle.compare_at_price && bundle.compare_at_price > 0 ? bundle.compare_at_price : null;
                const saving = compare ? compare - bundle.price : 0;
                return (
                  <div key={bundle.id} className="card overflow-hidden group">
                    <div className="grid sm:grid-cols-2">
                      <div className="relative aspect-square sm:aspect-auto overflow-hidden bg-gradient-to-br from-primary-50 to-secondary-50">
                        <SiteImage
                          src={bundle.image_url}
                          alt={bundle.name}
                          fill
                          sizes="(min-width: 768px) 25vw, (min-width: 640px) 50vw, 100vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                        {bundle.badge && (
                          <span className="absolute top-4 left-4 badge bg-secondary-500 text-dark-600">
                            {bundle.badge}
                          </span>
                        )}
                      </div>
                      <div className="p-6 flex flex-col">
                        <h3 className="font-heading text-xl font-bold text-dark-600 mb-2">{bundle.name}</h3>
                        <p className="text-dark-200 text-sm mb-4">{bundle.description}</p>
                        <div className="mt-auto">
                          <div className="flex items-baseline gap-3 mb-4">
                            <span className="font-heading text-2xl font-bold text-primary-600">
                              {formatNaira(bundle.price)}
                            </span>
                            {compare && (
                              <>
                                <span className="text-dark-200 line-through">
                                  {formatNaira(compare)}
                                </span>
                                <span className="badge bg-accent-100 text-accent-700">
                                  Save {formatNaira(saving)}
                                </span>
                              </>
                            )}
                          </div>
                          <AddBundleButton bundle={bundle} />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="text-center mt-10">
              <Link href="/bundles" className="btn-outline">
                View All Bundles
                <ChevronRightIcon className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </section>
      )}
      {/* CTA band */}
      <section className="py-20 bg-gradient-to-br from-primary-500 to-primary-700">
        <div className="container-x text-center">
          <h2 className="font-heading text-3xl md:text-5xl font-bold text-white mb-4 text-balance">
            Ready to Transform Your Lifestyle?
          </h2>
          <p className="text-white/80 text-lg mb-8 max-w-xl mx-auto">
            Join thousands of Nigerians who&apos;ve made Zarachills part of their daily routine.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/shop" className="btn-secondary text-base">
              Shop Now
              <ArrowRightIcon className="h-5 w-5" />
            </Link>
            <Link
              href="/find-blend"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 glass text-white font-semibold rounded-full hover:bg-white/20 transition-all"
            >
              Find Your Blend
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
