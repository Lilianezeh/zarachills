"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Mode = "signin" | "signup" | "forgot" | "reset";

const MIN_PASSWORD = 8;

/** Sign in / create account / forgot password (Supabase Auth, email + password) in the old card style. */
export default function AuthForm({ initialMode = "signin", authError = false }: { initialMode?: Mode; authError?: boolean }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(authError ? "That link has expired or was already used. Please try again." : null);
  const [notice, setNotice] = useState<string | null>(null);

  const go = (m: Mode) => {
    setMode(m);
    setError(null);
    setNotice(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const supabase = createClient();
    const origin = window.location.origin;

    if ((mode === "signup" || mode === "reset") && password.length < MIN_PASSWORD) {
      return setError(`Password must be at least ${MIN_PASSWORD} characters.`);
    }
    if (mode === "reset" && password !== confirm) return setError("The two passwords do not match.");

    setBusy(true);
    try {
      if (mode === "signin") {
        const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (err) return setError("Incorrect email or password.");
        router.refresh();
      } else if (mode === "signup") {
        const { data, error: err } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: name.trim() },
            emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent("/account")}`,
          },
        });
        if (err) return setError(err.message);
        // No session yet = email confirmation is on. An empty identities list = the address already has an account.
        if (data.user && data.user.identities?.length === 0) return setError("An account with this email already exists. Sign in instead.");
        if (data.session) router.refresh();
        else setNotice("Account created. Check your email and click the link to confirm it, then sign in. Orders you placed as a guest with this email will appear here.");
      } else if (mode === "forgot") {
        const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${origin}/auth/callback?next=${encodeURIComponent("/account?reset=1")}`,
        });
        if (err) return setError(err.message);
        setNotice("If an account exists for that email, a reset link is on its way.");
      } else {
        const { error: err } = await supabase.auth.updateUser({ password });
        if (err) return setError(err.message);
        router.replace("/account");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const title = { signin: "Sign In", signup: "Create Account", forgot: "Forgot Password", reset: "Set a New Password" }[mode];
  const intro = {
    signin: "Sign in to view your orders, manage your profile and saved addresses.",
    signup: "Create an account to save your details and track your orders.",
    forgot: "Enter your email and we will send you a link to reset your password.",
    reset: "Choose a new password for your account.",
  }[mode];
  const button = { signin: "Sign In", signup: "Create Account", forgot: "Send Reset Link", reset: "Save Password" }[mode];
  const link = "text-primary-600 hover:text-primary-700 font-medium";

  return (
    <div className="card p-8 max-w-md mx-auto lg:mx-0">
      <h1 className="font-heading text-2xl font-bold text-dark-600 dark:text-dark-100 mb-2">{title}</h1>
      <p className="text-dark-200 mb-6 text-sm">{intro}</p>

      <form onSubmit={submit} className="space-y-4" noValidate={false}>
        {mode === "signup" && (
          <div>
            <label htmlFor="auth-name" className="block text-sm font-medium text-dark-600 dark:text-dark-100 mb-1">Full name</label>
            <input id="auth-name" className="input-field" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} maxLength={120} />
          </div>
        )}
        {mode !== "reset" && (
          <div>
            <label htmlFor="auth-email" className="block text-sm font-medium text-dark-600 dark:text-dark-100 mb-1">Email</label>
            <input id="auth-email" type="email" className="input-field" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} maxLength={200} />
          </div>
        )}
        {mode !== "forgot" && (
          <div>
            <label htmlFor="auth-password" className="block text-sm font-medium text-dark-600 dark:text-dark-100 mb-1">
              {mode === "reset" ? "New password" : "Password"}
            </label>
            <input
              id="auth-password"
              type="password"
              className="input-field"
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              required
              minLength={mode === "signin" ? undefined : MIN_PASSWORD}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {mode !== "signin" && <p className="text-xs text-dark-200 mt-1">At least {MIN_PASSWORD} characters.</p>}
          </div>
        )}
        {mode === "reset" && (
          <div>
            <label htmlFor="auth-confirm" className="block text-sm font-medium text-dark-600 dark:text-dark-100 mb-1">Confirm password</label>
            <input id="auth-confirm" type="password" className="input-field" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          </div>
        )}

        {error && (
          <p role="alert" className="text-sm text-red-600 bg-red-50 rounded-xl px-4 py-3">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="text-sm text-primary-700 bg-primary-50 rounded-xl px-4 py-3">
            {notice}
          </p>
        )}

        <button type="submit" disabled={busy} className="btn-primary w-full disabled:opacity-60">
          {busy ? "Please wait..." : button}
        </button>
      </form>

      <div className="mt-6 text-sm text-dark-200 space-y-2 text-center">
        {mode === "signin" && (
          <>
            <p>
              <button type="button" onClick={() => go("forgot")} className={link}>Forgot password?</button>
            </p>
            <p>
              New here?{" "}
              <button type="button" onClick={() => go("signup")} className={link}>Create an account</button>
            </p>
          </>
        )}
        {mode === "signup" && (
          <p>
            Already have an account?{" "}
            <button type="button" onClick={() => go("signin")} className={link}>Sign in</button>
          </p>
        )}
        {mode === "forgot" && (
          <p>
            <button type="button" onClick={() => go("signin")} className={link}>Back to sign in</button>
          </p>
        )}
      </div>
    </div>
  );
}
