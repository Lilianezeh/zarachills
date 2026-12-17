"use client";

import { useEffect, useRef } from "react";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Open overlays, newest last: only the top one (say a confirm dialog over a drawer) handles keys.
const stack: HTMLElement[] = [];

/**
 * Keyboard behaviour for a drawer or dialog: focus moves in when it opens, Tab stays inside,
 * Escape closes it, and focus returns to where it was. Put the returned ref on the panel.
 */
export function useOverlay<T extends HTMLElement>(open: boolean, onClose: () => void) {
  const ref = useRef<T>(null);
  // Kept in a ref so a new onClose function on each render does not re-run the effect (and move focus).
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    const panel = ref.current;
    if (!open || !panel) return;
    const opener = document.activeElement as HTMLElement | null;
    const items = () => [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
    items()[0]?.focus();
    stack.push(panel);

    const onKey = (e: KeyboardEvent) => {
      if (stack.at(-1) !== panel) return;
      if (e.key === "Escape") return close.current();
      if (e.key !== "Tab") return;
      const list = items();
      const first = list[0];
      const last = list.at(-1);
      if (!first || !last) return;
      const inside = panel.contains(document.activeElement);
      if (e.shiftKey && (!inside || document.activeElement === first)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (!inside || document.activeElement === last)) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      stack.splice(stack.indexOf(panel), 1);
      opener?.focus();
    };
  }, [open]);

  return ref;
}
