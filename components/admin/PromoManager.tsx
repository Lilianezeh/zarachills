"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Tag, Trash2 } from "lucide-react";
import { deletePromo, savePromo, setPromoActive } from "@/app/admin/actions/content";
import { btnGhost, btnPrimary, card, inputCls } from "@/components/admin/styles";
import { ConfirmDialog, Drawer, EmptyState, Field, Spinner, Switch, useRun } from "@/components/admin/ui";
import { formatNaira } from "@/lib/format";

export type PromoRow = {
  id: string;
  code: string;
  discount_percent: number | null;
  discount_amount: number | null;
  min_order: number | null;
  max_uses: number | null;
  used_count: number;
  expires_at: string | null;
  active: boolean;
};

type Draft = { id: string | null; code: string; kind: "percent" | "amount"; value: string; min_order: string; max_uses: string; expires_at: string; active: boolean };

const blank: Draft = { id: null, code: "", kind: "percent", value: "", min_order: "", max_uses: "", expires_at: "", active: true };

const toLocal = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};
const optNum = (v: string) => (v.trim() === "" ? null : Number(v));

export default function PromoManager({ promos }: { promos: PromoRow[] }) {
  const router = useRouter();
  const { pending, run } = useRun();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [confirm, setConfirm] = useState<PromoRow | null>(null);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => (d ? { ...d, [k]: v } : d));

  const edit = (p: PromoRow) =>
    setDraft({
      id: p.id,
      code: p.code,
      kind: p.discount_percent != null ? "percent" : "amount",
      value: String(p.discount_percent ?? p.discount_amount ?? ""),
      min_order: p.min_order == null ? "" : String(p.min_order),
      max_uses: p.max_uses == null ? "" : String(p.max_uses),
      expires_at: toLocal(p.expires_at),
      active: p.active,
    });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    run(
      () =>
        savePromo({
          id: draft.id,
          code: draft.code,
          kind: draft.kind,
          value: Number(draft.value),
          min_order: optNum(draft.min_order),
          max_uses: optNum(draft.max_uses),
          expires_at: draft.expires_at ? new Date(draft.expires_at).toISOString() : null,
          active: draft.active,
        }),
      {
        success: "Promo code saved",
        then: () => {
          setDraft(null);
          router.refresh();
        },
      },
    );
  };

  const expired = (p: PromoRow) => !!p.expires_at && new Date(p.expires_at) < new Date();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-stone-500 dark:text-dark-100">
          {promos.length} code{promos.length === 1 ? "" : "s"}
        </p>
        <button className={btnPrimary} onClick={() => setDraft(blank)}>
          <Plus className="h-4 w-4" /> New code
        </button>
      </div>

      {promos.length === 0 ? (
        <EmptyState icon={Tag} title="No promo codes yet" />
      ) : (
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full text-sm min-w-[680px]">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-stone-400 border-b border-stone-100 dark:border-dark-500">
                <th className="px-4 py-3 font-medium">Code</th>
                <th className="px-4 py-3 font-medium">Discount</th>
                <th className="px-4 py-3 font-medium">Min order</th>
                <th className="px-4 py-3 font-medium">Used</th>
                <th className="px-4 py-3 font-medium">Expires</th>
                <th className="px-4 py-3 font-medium text-center">Active</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {promos.map((p) => (
                <tr key={p.id} className="border-b last:border-0 border-stone-50 dark:border-dark-500">
                  <td className="px-4 py-3 font-mono font-bold text-primary-600">{p.code}</td>
                  <td className="px-4 py-3 text-stone-700 dark:text-dark-100">
                    {p.discount_percent != null ? `${p.discount_percent}% off` : `${formatNaira(p.discount_amount ?? 0)} off`}
                  </td>
                  <td className="px-4 py-3 text-stone-500">{p.min_order ? formatNaira(p.min_order) : "—"}</td>
                  <td className="px-4 py-3 text-stone-500">
                    {p.used_count}
                    {p.max_uses ? ` / ${p.max_uses}` : ""}
                  </td>
                  <td className={`px-4 py-3 ${expired(p) ? "text-red-500" : "text-stone-500"}`}>
                    {p.expires_at ? new Date(p.expires_at).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" }) : "Never"}
                    {expired(p) && " (expired)"}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <Switch checked={p.active} disabled={pending} label={`${p.code} active`} onChange={(v) => run(() => setPromoActive(p.id, v), { success: "Saved", then: () => router.refresh() })} />
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button onClick={() => edit(p)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-200 dark:border-dark-500 text-xs text-stone-500 hover:border-primary-400 hover:text-primary-600">
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button onClick={() => setConfirm(p)} aria-label={`Delete ${p.code}`} className="ml-2 inline-flex items-center px-2.5 py-1.5 rounded-lg border border-stone-200 dark:border-dark-500 text-stone-400 hover:border-red-300 hover:text-red-500">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Drawer open={!!draft} title={draft?.id ? "Edit promo code" : "New promo code"} onClose={() => setDraft(null)}>
        {draft && (
          <form onSubmit={submit} className="space-y-4">
            <Field label="Code *" hint="Customers can type it in any case. Stored in capitals.">
              <input required value={draft.code} onChange={(e) => set("code", e.target.value.toUpperCase())} maxLength={30} className={`${inputCls} font-mono`} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Discount type">
                <select value={draft.kind} onChange={(e) => set("kind", e.target.value as "percent" | "amount")} className={inputCls}>
                  <option value="percent">Percent off</option>
                  <option value="amount">Amount off (₦)</option>
                </select>
              </Field>
              <Field label={draft.kind === "percent" ? "Percent *" : "Amount (₦) *"}>
                <input required type="number" min={1} max={draft.kind === "percent" ? 100 : undefined} step={draft.kind === "percent" ? "any" : 1} value={draft.value} onChange={(e) => set("value", e.target.value)} className={inputCls} />
              </Field>
              <Field label="Minimum order (₦)">
                <input type="number" min={0} step={1} value={draft.min_order} onChange={(e) => set("min_order", e.target.value)} className={inputCls} />
              </Field>
              <Field label="Usage limit">
                <input type="number" min={1} step={1} value={draft.max_uses} onChange={(e) => set("max_uses", e.target.value)} className={inputCls} />
              </Field>
            </div>
            <Field label="Expires" hint="Leave empty for no expiry.">
              <input type="datetime-local" value={draft.expires_at} onChange={(e) => set("expires_at", e.target.value)} className={inputCls} />
            </Field>
            <label className="flex items-center gap-3 text-sm text-stone-600 dark:text-dark-100">
              <Switch checked={draft.active} onChange={(v) => set("active", v)} label="Active" />
              Active
            </label>
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={pending} className={btnPrimary}>
                {pending && <Spinner />} Save code
              </button>
              <button type="button" className={btnGhost} onClick={() => setDraft(null)}>
                Cancel
              </button>
            </div>
          </form>
        )}
      </Drawer>

      <ConfirmDialog
        open={!!confirm}
        title="Delete this promo code?"
        message={
          <>
            <strong>{confirm?.code}</strong> will stop working. Past orders keep their discount.
          </>
        }
        pending={pending}
        onCancel={() => setConfirm(null)}
        onConfirm={() =>
          confirm &&
          run(() => deletePromo(confirm.id), {
            success: "Promo code deleted",
            then: () => {
              setConfirm(null);
              router.refresh();
            },
          })
        }
      />
    </div>
  );
}
