"use client";

import { useState } from "react";
import Link from "next/link";
import { submitContact } from "@/app/actions/forms";
import { CheckIcon, SendIcon } from "@/components/icons";

const EMPTY = { name: "", email: "", subject: "", message: "" };
const label = "block text-sm font-medium text-stone-700 dark:text-dark-100 mb-1";

export default function ContactForm() {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    const result = await submitContact({ ...form, website });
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
      <h2 className="font-heading text-2xl font-bold text-stone-800 dark:text-dark-100 mb-2">Send Us a Message</h2>
      <p className="text-stone-400 dark:text-dark-300 mb-6">We&apos;ll get back to you within 24 hours.</p>
      {status === "success" ? (
        <div className="text-center py-12">
          <div className="w-20 h-20 rounded-full bg-primary-100 flex items-center justify-center mx-auto mb-6">
            <CheckIcon className="h-10 w-10 text-primary-600" />
          </div>
          <h3 className="font-heading text-xl font-bold text-stone-800 dark:text-dark-100 mb-2">Message Sent!</h3>
          <p className="text-stone-400 dark:text-dark-300 mb-6">Thank you for reaching out. We&apos;ll respond within 24 hours.</p>
          <Link href="/" className="btn-primary">
            Back to Home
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
          <div>
            <label className={label}>Name *</label>
            <input required maxLength={120} value={form.name} onChange={set("name")} className="input-field" placeholder="Your name" />
          </div>
          <div>
            <label className={label}>Email *</label>
            <input type="email" required maxLength={200} value={form.email} onChange={set("email")} className="input-field" placeholder="you@email.com" />
          </div>
          <div>
            <label className={label}>Subject</label>
            <input maxLength={200} value={form.subject} onChange={set("subject")} className="input-field" placeholder="What's this about?" />
          </div>
          <div>
            <label className={label}>Message *</label>
            <textarea required rows={5} maxLength={5000} value={form.message} onChange={set("message")} className="input-field resize-none" placeholder="Your message..." />
          </div>
          {status === "error" && <p role="alert" className="text-red-500 text-sm">{error}</p>}
          <button type="submit" disabled={status === "loading"} className="btn-primary w-full">
            {status === "loading" ? "Sending..." : "Send Message"}
            <SendIcon className="h-4 w-4" />
          </button>
        </form>
      )}
    </div>
  );
}
