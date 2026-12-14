"use client";

import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

/**
 * True when the browser's signed-in user has profiles.is_admin = true. Used ONLY to decide whether
 * to show the "Admin" nav item; /admin itself is protected on the server (proxy, layout, every
 * page and action), so a wrong answer here can never grant access.
 * Visitors without a session cause no network request (getSession reads the stored cookie).
 */
export function useIsAdmin(): boolean {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return;
    const supabase = createClient();
    let alive = true;

    const check = async (session: Session | null) => {
      if (!session) {
        if (alive) setIsAdmin(false);
        return;
      }
      const { data } = await supabase.from("profiles").select("is_admin").eq("id", session.user.id).maybeSingle();
      if (alive) setIsAdmin(data?.is_admin === true);
    };

    supabase.auth.getSession().then(({ data }) => check(data.session));
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      // Not awaited inside the callback: supabase-js can deadlock on its own lock otherwise.
      setTimeout(() => void check(session), 0);
    });
    return () => {
      alive = false;
      subscription.unsubscribe();
    };
  }, []);

  return isAdmin;
}
