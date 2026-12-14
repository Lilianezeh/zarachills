"use client";

import { useState } from "react";
import { SendIcon } from "@/components/icons";
import { createClient } from "@/lib/supabase/client";

/** The one newsletter block on the site (lives in the footer). Inserts into newsletter_subscribers. */
export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setStatus("loading");
    const { error } = await createClient().from("newsletter_subscribers").insert({ email });
    // 23505 = already subscribed: treat as success, like the old site.
    if (error && error.code !== "23505") {
      setStatus("error");
      return;
    }
    setStatus("success");
    setEmail("");
  };

  return (
    <>
      <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-3">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          required
          className="flex-1 w-full px-4 py-3 rounded-full bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-secondary-500"
        />
        <button type="submit" disabled={status === "loading"} className="btn-secondary whitespace-nowrap">
          {status === "loading" ? "..." : status === "success" ? "Subscribed!" : "Subscribe"}
          {status === "idle" && <SendIcon className="h-4 w-4" />}
        </button>
      </form>
      {status === "success" && (
        <p className="text-secondary-400 text-sm md:col-span-2 -mt-4">You&apos;re in! Welcome to the tribe.</p>
      )}
      {status === "error" && (
        <p className="text-red-400 text-sm md:col-span-2 -mt-4">Something went wrong. Please try again.</p>
      )}
    </>
  );
}
