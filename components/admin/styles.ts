// Class names and labels shared by server and client admin components (no "use client" here, so
// server components can import the values).

export const card = "bg-white dark:bg-dark-600 rounded-2xl border border-stone-100 dark:border-dark-500 shadow-sm";
export const inputCls =
  "w-full border border-stone-200 dark:border-dark-500 bg-white dark:bg-dark-600 text-stone-700 dark:text-dark-100 rounded-xl px-3 py-2 text-sm placeholder:text-stone-400 focus:outline-none focus:border-primary-400 transition-colors disabled:bg-stone-50 disabled:text-stone-400";
export const btnPrimary =
  "inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-primary-500 hover:bg-primary-600 disabled:opacity-60 text-white rounded-xl text-sm font-medium transition-colors";
export const btnGhost =
  "inline-flex items-center justify-center gap-1.5 px-3 py-2 border border-stone-200 dark:border-dark-500 rounded-xl text-sm text-stone-600 dark:text-dark-100 hover:border-stone-400 bg-white dark:bg-dark-600 disabled:opacity-60 transition-colors";
export const btnDanger =
  "inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-red-500 hover:bg-red-600 disabled:opacity-60 text-white rounded-xl text-sm font-medium transition-colors";


export const ORDER_STATUS = {
  pending: { label: "Pending", short: "Pending", color: "bg-amber-50 text-amber-700 border-amber-200" },
  processing: { label: "Preparing", short: "Preparing", color: "bg-blue-50 text-blue-700 border-blue-200" },
  delivered: { label: "Delivered", short: "Delivered", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  cancelled: { label: "Cancelled", short: "Cancelled", color: "bg-red-50 text-red-700 border-red-200" },
} as const;
