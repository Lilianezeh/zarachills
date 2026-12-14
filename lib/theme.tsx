"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { THEME_STORAGE_KEY } from "@/lib/theme-script";

export type ThemeMode = "light" | "dark" | "system";

type ThemeContextValue = {
  mode: ThemeMode;
  theme: "light" | "dark";
  setMode: (mode: ThemeMode) => void;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function systemTheme(): "light" | "dark" {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme: "light" | "dark") {
  const el = document.documentElement;
  el.classList.toggle("dark", theme === "dark");
  el.style.colorScheme = theme;
}

/** Light / dark / system theme, saved in localStorage (same behaviour as the old site). */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Server and first client render use "system"/"light"; the stored value is read after mount.
  // The inline script in <head> already put the right class on <html>, so there is no flash.
  const [mode, setModeState] = useState<ThemeMode>("system");
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    let stored: ThemeMode = "system";
    try {
      const s = localStorage.getItem(THEME_STORAGE_KEY);
      if (s === "light" || s === "dark" || s === "system") stored = s;
    } catch {
      /* storage unavailable */
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading localStorage must wait for mount to keep hydration identical
    setModeState(stored);
  }, []);

  useEffect(() => {
    const apply = () => {
      const next = mode === "system" ? systemTheme() : mode;
      setTheme(next);
      applyTheme(next);
    };
    apply();
    if (mode !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [mode]);

  const setMode = (next: ThemeMode) => {
    setModeState(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      /* private mode: theme still applies for this visit */
    }
  };

  const toggle = () => setMode((mode === "system" ? systemTheme() : mode) === "dark" ? "light" : "dark");

  return (
    <ThemeContext.Provider value={{ mode, theme, setMode, toggle }}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
