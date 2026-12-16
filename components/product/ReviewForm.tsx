"use client";

import { useState } from "react";
import { submitReview } from "@/app/actions/reviews";
import { StarIcon } from "@/components/icons";

const EMPTY = { name: "", location: "", body: "" };
const label = "block text-sm font-medium text-dark-600 dark:text-dark-100 mb-1";

export default function ReviewForm({ productId }: { productId: string }) {
  const [form, setForm] = useState(EMPTY);
  const [rating, setRating] = useState(0);
  const [website, setWebsite] = useState(""); // honeypot
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating) return setError("Choose a star rating");
    setBusy(true);
    setError(null);
    try {
      const res = await submitReview({ ...form, rating, website, product_id: productId });
      if (!res.ok) setError(res.message);
      else setSent(true);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card p-8 max-w-3xl">
      <h2 className="font-heading text-2xl font-bold text-dark-600 dark:text-white mb-6">Write a Review</h2>
      {sent ? (
        <p role="status" className="text-sm text-primary-700 bg-primary-50 rounded-xl px-4 py-3">
          Thank you! Your review will appear once it has been approved.
        </p>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <input
            type="text"
            name="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="absolute left-[-9999px] h-0 w-0 opacity-0"
          />
          <fieldset>
            <legend className={label}>Rating *</legend>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <label key={n} className="cursor-pointer p-1 rounded-full has-focus-visible:ring-2 has-focus-visible:ring-primary-500">
                  <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="sr-only" />
                  <span className="sr-only">{n} out of 5</span>
                  <StarIcon className={`h-7 w-7 text-secondary-500 transition-transform hover:scale-110 ${n <= rating ? "fill-secondary-500" : ""}`} />
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="review-name" className={label}>Name *</label>
              <input id="review-name" required maxLength={80} value={form.name} onChange={set("name")} className="input-field" placeholder="Your name" />
            </div>
            <div>
              <label htmlFor="review-location" className={label}>Location</label>
              <input id="review-location" maxLength={80} value={form.location} onChange={set("location")} className="input-field" placeholder="City (optional)" />
            </div>
          </div>
          <div>
            <label htmlFor="review-body" className={label}>Comment *</label>
            <textarea id="review-body" required rows={4} maxLength={2000} value={form.body} onChange={set("body")} className="input-field resize-none" placeholder="What did you think?" />
          </div>
          {error && (
            <p role="alert" className="text-red-500 text-sm">{error}</p>
          )}
          <button type="submit" disabled={busy} className="btn-primary disabled:opacity-60">
            {busy ? "Sending..." : "Submit Review"}
          </button>
        </form>
      )}
    </div>
  );
}
