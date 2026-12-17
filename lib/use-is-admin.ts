"use client";

import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";

/** Supabase keeps the session in "sb-<project>-auth-token" cookies (possibly split into .0, .1). */
const hasSessionCookie = () => /(^|;\s*)sb-[^=]+-auth-token(\.\d+)?=/.test(document.cookie);

/**
 * True when the browser's signed-in user has profiles.is_admin = true. Used ONLY to decide whether
 * to show the "Admin" nav item; /admin itself is protected on the server (proxy, layout, every
 * page and action), so a wrong answer here can never grant access.
 * Without a session cookie the (large) Supabase client is left out of the page's first load; Next.js
 * may still prefetch it for linked pages that use it. Every sign-in ends in a full page load.
 */
export function useIsAdmin(): boolean {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !hasSessionCookie()) return;
    let alive = true;
    let unsubscribe = () => {};

    void import("@/lib/supabase/client").then(({ createClient }) => {
      if (!alive) return;
      const supabase = createClient();

      const check = async (session: Session | null) => {
        if (!session) {
          if (alive) setIsAdmin(false);
          return;
        }
        const { data } = await supabase.from("profiles").select("is_admin").eq("id", session.user.id).maybeSingle();
        if (alive) setIsAdmin(data?.is_admin === true);
      };

      void supabase.auth.getSession().then(({ data }) => check(data.session));
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        // Not awaited inside the callback: supabase-js can deadlock on its own lock otherwise.
        setTimeout(() => void check(session), 0);
      });
      unsubscribe = () => subscription.unsubscribe();
    });

    return () => {
      alive = false;
      unsubscribe();
    };
  }, []);

  return isAdmin;
}
