"use client";

import { useState } from "react";
import { SendIcon } from "@/components/icons";
import { subscribeNewsletter } from "@/app/actions/forms";

/** The one newsletter block on the site (lives in the footer). Inserts into newsletter_subscribers. */
export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [website, setWebsite] = useState(""); // honeypot: real visitors never fill this
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "already" | "error">("idle");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setStatus("loading");
    const result = await subscribeNewsletter({ email, website });
    if (!result.ok) {
      setError(result.message);
      setStatus("error");
      return;
    }
    setEmail("");
    if (result.already) {
      setStatus("already");
      return;
    }
    setStatus("success");
  };

  return (
    <>
      <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-3">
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
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          required
          className="flex-1 w-full px-4 py-3 rounded-full bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-secondary-500"
        />
        <button type="submit" disabled={status === "loading"} className="btn-secondary whitespace-nowrap">
          {status === "loading" ? "..." : status === "success" || status === "already" ? "Subscribed!" : "Subscribe"}
          {status === "idle" && <SendIcon className="h-4 w-4" />}
        </button>
      </form>
      {status === "success" && (
        <p className="text-secondary-400 text-sm md:col-span-2 -mt-4">You&apos;re in! Welcome to the tribe.</p>
      )}
      {status === "already" && (
        <p className="text-secondary-400 text-sm md:col-span-2 -mt-4">
          You&apos;re already subscribed. Thanks for being part of the tribe!
        </p>
      )}
      {status === "error" && (
        <p className="text-red-400 text-sm md:col-span-2 -mt-4">{error}</p>
      )}
    </>
  );
}
