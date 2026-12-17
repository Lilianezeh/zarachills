"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon, MonitorIcon, MoonIcon, SunIcon } from "@/components/icons";
import { type ThemeMode, useTheme } from "@/lib/theme";

const OPTIONS: { value: ThemeMode; label: string; icon: typeof SunIcon }[] = [
  { value: "light", label: "Light", icon: SunIcon },
  { value: "dark", label: "Dark", icon: MoonIcon },
  { value: "system", label: "Device", icon: MonitorIcon },
];

/** Light / Dark / Device dropdown, same markup and classes as the old site. */
export default function ThemeToggle() {
  const { mode, setMode } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !ref.current?.contains(document.activeElement)) return;
      setOpen(false);
      ref.current.querySelector("button")?.focus();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="p-2 rounded-full hover:bg-dark-600/5 dark:hover:bg-white/10 transition-colors"
        aria-label="Toggle theme"
        aria-expanded={open}
      >
        {/* Both icons render and CSS picks one, so the server HTML matches the stored theme. */}
        <MoonIcon className="hidden dark:block h-5 w-5 text-secondary-400" />
        <SunIcon className="dark:hidden h-5 w-5 text-primary-500" />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-2 w-44 bg-white dark:bg-dark-600 rounded-2xl shadow-xl border border-gray-100 dark:border-dark-400 p-2 z-50 animate-scale-in origin-top-right">
          <p className="px-3 py-1.5 text-xs font-medium text-dark-200 dark:text-dark-300 uppercase tracking-wider">
            Appearance
          </p>
          {OPTIONS.map((o) => (
            <button
              key={o.value}
              onClick={() => {
                setMode(o.value);
                setOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                mode === o.value
                  ? "bg-primary-50 dark:bg-primary-500/20 text-primary-600 dark:text-primary-400"
                  : "text-dark-600 dark:text-dark-100 hover:bg-gray-50 dark:hover:bg-dark-500"
              }`}
            >
              <o.icon className="h-4 w-4" />
              {o.label}
              {mode === o.value && <CheckIcon className="h-4 w-4 ml-auto" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
