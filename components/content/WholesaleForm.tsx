"use client";

import { useState } from "react";
import Link from "next/link";
import { submitWholesale } from "@/app/actions/forms";
import { ArrowRightIcon, CheckIcon } from "@/components/icons";

const EMPTY = {
  business_name: "",
  contact_name: "",
  email: "",
  phone: "",
  business_type: "",
  location: "",
  message: "",
};

const BUSINESS_TYPES = ["Gym", "Supermarket", "Café", "Hotel", "Distributor", "Other"];

const label = "block text-sm font-medium text-stone-700 dark:text-dark-100 mb-1";

export default function WholesaleForm() {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    const result = await submitWholesale({ ...form, website } as Parameters<typeof submitWholesale>[0]);
    if (!result.ok) {
      setError(result.message);
      setStatus("error");
      return;
    }
    setForm(EMPTY);
    setStatus("success");
  };

  return (
    <div className="card p-8">
      <h3 className="font-heading text-2xl font-bold text-stone-800 dark:text-dark-100 mb-2">Partner Inquiry</h3>
      <p className="text-stone-400 dark:text-dark-300 mb-6">Fill out the form and we&apos;ll be in touch within 48 hours.</p>
      {status === "success" ? (
        <div className="text-center py-12">
          <div className="w-20 h-20 rounded-full bg-primary-100 flex items-center justify-center mx-auto mb-6">
            <CheckIcon className="h-10 w-10 text-primary-600" />
          </div>
          <h3 className="font-heading text-xl font-bold text-stone-800 dark:text-dark-100 mb-2">Inquiry Received!</h3>
          <p className="text-stone-400 dark:text-dark-300 mb-6">
            Thank you for your interest. Our team will contact you within 48 hours.
          </p>
          <Link href="/" className="btn-primary">
            Back to Home <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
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
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={label}>Business Name *</label>
              <input required maxLength={150} value={form.business_name} onChange={set("business_name")} className="input-field" placeholder="Your business name" />
            </div>
            <div>
              <label className={label}>Contact Name *</label>
              <input required maxLength={120} value={form.contact_name} onChange={set("contact_name")} className="input-field" placeholder="Your full name" />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={label}>Email *</label>
              <input type="email" required maxLength={200} value={form.email} onChange={set("email")} className="input-field" placeholder="you@business.com" />
            </div>
            <div>
              <label className={label}>Phone</label>
              <input maxLength={30} value={form.phone} onChange={set("phone")} className="input-field" placeholder="080..." />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={label}>Business Type</label>
              <select value={form.business_type} onChange={set("business_type")} className="input-field">
                <option value="">Select type</option>
                {BUSINESS_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={label}>Location</label>
              <input maxLength={150} value={form.location} onChange={set("location")} className="input-field" placeholder="City, State" />
            </div>
          </div>
          <div>
            <label className={label}>Message</label>
            <textarea
              rows={4}
              maxLength={3000}
              value={form.message}
              onChange={set("message")}
              className="input-field resize-none"
              placeholder="Tell us about your business and what you're looking for..."
            />
          </div>
          {status === "error" && (
            <p role="alert" className="text-red-500 text-sm">{error}</p>
          )}
          <button type="submit" disabled={status === "loading"} className="btn-primary w-full">
            {status === "loading" ? "Sending..." : "Submit Inquiry"}
          </button>
        </form>
      )}
    </div>
  );
}
