"use client";

import { useState } from "react";
import { QuoteIcon, StarIcon } from "@/components/icons";
import type { Review } from "@/lib/types";

const PAGE = 5;

const date = (iso: string) =>
  new Date(iso).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" });

/** Approved reviews in the old testimonial card style. `reviews` arrive newest first. */
export default function ProductReviews({ reviews }: { reviews: Review[] }) {
  const [shown, setShown] = useState(PAGE);
  if (reviews.length === 0) return null;

  return (
    <section className="container-x pb-16">
      <h2 className="font-heading text-2xl md:text-3xl font-bold text-dark-600 dark:text-white mb-8">Customer Reviews</h2>
      <div className="grid md:grid-cols-3 gap-6">
        {reviews.slice(0, shown).map((r) => (
          <div key={r.id} className="card p-8 flex flex-col animate-fade-in-up">
            <QuoteIcon className="h-10 w-10 text-primary-200 mb-4" />
            <div className="flex items-center gap-1 mb-4" role="img" aria-label={`${r.rating} out of 5 stars`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <StarIcon key={n} className={`h-4 w-4 text-secondary-500 ${n <= r.rating ? "fill-secondary-500" : ""}`} />
              ))}
            </div>
            {r.body && (
              <p className="text-dark-600 dark:text-dark-200 mb-6 leading-relaxed whitespace-pre-line break-words">&quot;{r.body}&quot;</p>
            )}
            <div className="flex items-center gap-3 mt-auto">
              <div
                aria-hidden="true"
                className="w-12 h-12 shrink-0 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-heading font-bold text-lg"
              >
                {Array.from(r.name)[0]?.toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="font-heading font-semibold text-dark-600 dark:text-dark-100 break-words">{r.name}</p>
                {r.location && <p className="text-sm text-dark-200 break-words">{r.location}</p>}
                <p className="text-xs text-dark-200">
                  <time dateTime={r.created_at}>{date(r.created_at)}</time>
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
      {shown < reviews.length && (
        <div className="text-center mt-8">
          <button type="button" onClick={() => setShown(shown + PAGE)} className="btn-outline">
            Show more
          </button>
        </div>
      )}
    </section>
  );
}
