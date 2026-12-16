"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, useTransition } from "react";
import { AlertTriangle, CheckCircle2, Loader2, X } from "lucide-react";
import type { ActionResult } from "@/lib/admin/result";
import { btnDanger, btnGhost, card } from "@/components/admin/styles";

/* ---------- Toasts ---------- */
type Toast = { id: number; message: string; kind: "ok" | "error" };
const ToastContext = createContext<(message: string, kind?: "ok" | "error") => void>(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const next = useRef(0);
  const push = useCallback((message: string, kind: "ok" | "error" = "ok") => {
    const id = ++next.current;
    setToasts((t) => [...t, { id, message, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === "error" ? 6000 : 3000);
  }, []);
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="fixed bottom-4 right-4 left-4 sm:left-auto z-[60] flex flex-col gap-2 items-end pointer-events-none" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.kind === "error" ? "alert" : "status"}
            className={`pointer-events-auto flex items-start gap-2 max-w-sm rounded-xl px-4 py-3 text-sm shadow-lg text-white ${
              t.kind === "error" ? "bg-red-600" : "bg-stone-800"
            }`}
          >
            {t.kind === "error" ? <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" /> : <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-primary-300" />}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/**
 * Runs a server action with a pending flag and a toast for the result.
 * `run(() => action(...), { success: "Saved", then: () => router.refresh() })`
 */
export function useRun() {
  const toast = useToast();
  const [pending, start] = useTransition();
  const run = useCallback(
    <T,>(fn: () => Promise<ActionResult<T>>, opts: { success?: string; then?: (data: T | undefined) => void } = {}) => {
      start(async () => {
        const res = await fn();
        if (res.ok) {
          if (opts.success) toast(opts.success);
          opts.then?.(res.data);
        } else {
          toast(res.message, "error");
        }
      });
    },
    [toast],
  );
  return { pending, run };
}

/* ---------- Form bits ---------- */
export function Field({
  label,
  hint,
  children,
  className = "",
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-xs font-medium text-stone-500 dark:text-dark-100 mb-1">{label}</span>
      {children}
      {hint && <span className="block text-xs text-stone-400 dark:text-dark-300 mt-1">{hint}</span>}
    </label>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-60 ${
        checked ? "bg-primary-500" : "bg-stone-300"
      }`}
    >
      <span className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-6" : "translate-x-1"}`} />
    </button>
  );
}

export function Spinner({ className = "h-4 w-4" }: { className?: string }) {
  return <Loader2 className={`${className} animate-spin`} />;
}

/* ---------- Dialogs ---------- */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Delete",
  pending,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: React.ReactNode;
  confirmLabel?: string;
  pending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEscape(open, onCancel);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="absolute inset-0 bg-black/50" onClick={onCancel} />
      <div className={`${card} relative w-full max-w-sm p-6`}>
        <h2 id="confirm-title" className="font-heading font-bold text-stone-800 dark:text-dark-100 text-lg mb-2">
          {title}
        </h2>
        <p className="text-sm text-stone-500 dark:text-dark-100 mb-6">{message}</p>
        <div className="flex justify-end gap-2">
          <button className={btnGhost} onClick={onCancel} disabled={pending}>
            Cancel
          </button>
          <button className={btnDanger} onClick={onConfirm} disabled={pending}>
            {pending && <Spinner />} {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function Drawer({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEscape(open, onClose);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="absolute top-0 right-0 bottom-0 w-full max-w-lg bg-white dark:bg-dark-600 shadow-2xl flex flex-col animate-slide-in-right">
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100 dark:border-dark-500">
          <h2 className="font-heading font-bold text-stone-800 dark:text-dark-100 text-lg">{title}</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-stone-100 dark:hover:bg-dark-500 flex items-center justify-center" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

function useEscape(active: boolean, onEscape: () => void) {
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onEscape();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, onEscape]);
}

/* ---------- Display ---------- */
export function EmptyState({ icon: Icon, title, hint }: { icon: React.ElementType; title: string; hint?: string }) {
  return (
    <div className={`${card} p-16 text-center`}>
      <Icon className="h-10 w-10 text-stone-300 mx-auto mb-3" />
      <p className="text-stone-500 dark:text-dark-100 font-medium">{title}</p>
      {hint && <p className="text-stone-400 dark:text-dark-300 text-sm mt-1">{hint}</p>}
    </div>
  );
}
