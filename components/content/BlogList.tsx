"use client";

import SiteImage from "@/components/SiteImage";
import { useState } from "react";
import Link from "next/link";
import { ArrowRightIcon, CalendarIcon, ClockIcon } from "@/components/icons";
import { readTime } from "@/lib/format";
import type { BlogPost } from "@/lib/types";

/** Category tabs + featured post + grid, as on the old /blog page. */
export default function BlogList({ posts }: { posts: BlogPost[] }) {
  const [category, setCategory] = useState<string | null>(null);

  const categories = [...new Set(posts.map((p) => p.category).filter((c): c is string => Boolean(c)))];
  const visible = category ? posts.filter((p) => p.category === category) : posts;
  const featured = visible[0];
  const rest = visible.slice(1);

  const tab = (active: boolean) =>
    `px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
      active ? "bg-primary-500 text-white" : "bg-gray-100 text-dark-600 hover:bg-gray-200"
    }`;

  return (
    <section className="container-x py-12">
      <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide mb-10">
        <button onClick={() => setCategory(null)} className={tab(category === null)}>
          All Articles
        </button>
        {categories.map((c) => (
          <button key={c} onClick={() => setCategory(c)} className={tab(category === c)}>
            {c}
          </button>
        ))}
      </div>

      {!featured && <p className="text-dark-200 text-lg text-center py-20">No articles yet. Check back soon.</p>}

      {featured && (
        <Link href={`/blog/${featured.slug}`} className="card card-hover cursor-pointer overflow-hidden mb-12 group block">
          <div className="grid md:grid-cols-2">
            <div className="relative aspect-video md:aspect-auto overflow-hidden">
              <SiteImage
                src={featured.cover_url}
                alt={featured.title}
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                loading="eager"
                fetchPriority="high"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <div className="p-8 flex flex-col justify-center">
              <span className="badge bg-primary-50 text-primary-600 mb-4 self-start">
                Featured · {featured.category}
              </span>
              <h2 className="font-heading text-2xl md:text-3xl font-bold text-dark-600 mb-4 group-hover:text-primary-600 transition-colors">
                {featured.title}
              </h2>
              <p className="text-dark-200 mb-6">{featured.excerpt}</p>
              <div className="flex items-center gap-4 text-sm text-dark-200">
                <span>{featured.author}</span>
                <span className="flex items-center gap-1">
                  <ClockIcon className="h-3 w-3" /> {readTime(featured.read_minutes)}
                </span>
              </div>
              <span className="flex items-center gap-2 text-primary-600 font-semibold mt-4 group-hover:gap-3 transition-all">
                Read Article <ArrowRightIcon className="h-4 w-4" />
              </span>
            </div>
          </div>
        </Link>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {rest.map((p, i) => (
          <Link
            key={p.id}
            href={`/blog/${p.slug}`}
            className="card card-hover cursor-pointer overflow-hidden group animate-fade-in-up block"
            style={{ animationDelay: `${i * 0.1}s` }}
          >
            <div className="relative aspect-video overflow-hidden">
              <SiteImage
                src={p.cover_url}
                alt={p.title}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                className="object-cover transition-transform duration-700 group-hover:scale-110"
              />
            </div>
            <div className="p-6">
              <span className="badge bg-secondary-100 text-secondary-700 mb-3">{p.category}</span>
              <h3 className="font-heading font-bold text-lg text-dark-600 mb-2 group-hover:text-primary-600 transition-colors line-clamp-2">
                {p.title}
              </h3>
              <p className="text-dark-200 text-sm mb-4 line-clamp-2">{p.excerpt}</p>
              <div className="flex items-center gap-3 text-xs text-dark-200">
                <span className="flex items-center gap-1">
                  <CalendarIcon className="h-3 w-3" />
                  {new Date(p.published_at).toLocaleDateString("en-NG", { month: "short", day: "numeric" })}
                </span>
                <span className="flex items-center gap-1">
                  <ClockIcon className="h-3 w-3" /> {readTime(p.read_minutes)}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
