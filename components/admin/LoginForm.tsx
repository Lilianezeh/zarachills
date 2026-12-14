"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { adminLogin } from "@/app/admin/actions/auth";

/** Same look as the old "Admin Dashboard" password screen, now with email + password. */
export default function LoginForm() {
  const [state, action, pending] = useActionState(adminLogin, undefined);
  const [show, setShow] = useState(false);
  const input =
    "w-full bg-white/10 border text-white placeholder-stone-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary-400 focus:bg-white/15 transition-all";

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-stone-900 via-stone-800 to-stone-900 px-4">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary-900/20 via-transparent to-transparent" />
      <div
        // key forces the shake to replay on every failed attempt
        key={state?.error ?? "ok"}
        className={`relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-10 w-full max-w-sm shadow-2xl ${
          state?.error ? "animate-[shake_0.4s_ease]" : ""
        }`}
      >
        <style>{`@keyframes shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}`}</style>
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center shadow-lg mb-4">
            <Lock className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white font-heading tracking-tight">Admin Dashboard</h1>
          <p className="text-stone-400 text-sm mt-1">ZaraChills Organic Blend</p>
        </div>

        <form action={action} className="space-y-4">
          <input
            name="email"
            type="email"
            autoComplete="username"
            required
            autoFocus
            placeholder="Admin email"
            aria-label="Admin email"
            className={`${input} ${state?.error ? "border-red-500" : "border-white/20"}`}
          />
          <div className="relative">
            <input
              name="password"
              type={show ? "text" : "password"}
              autoComplete="current-password"
              required
              placeholder="Enter admin password"
              aria-label="Password"
              className={`${input} pr-11 ${state?.error ? "border-red-500" : "border-white/20"}`}
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              aria-label={show ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white transition-colors"
            >
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {state?.error && (
            <p role="alert" className="text-red-400 text-xs text-center">
              {state.error}
            </p>
          )}
          <button
            type="submit"
            disabled={pending}
            className="w-full bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 disabled:opacity-60 text-white rounded-xl py-3 text-sm font-semibold transition-all shadow-lg hover:shadow-primary-500/25"
          >
            {pending ? "Signing in..." : "Access Dashboard"}
          </button>
        </form>
      </div>
    </div>
  );
}
