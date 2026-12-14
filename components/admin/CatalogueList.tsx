"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Package, Pencil, Plus } from "lucide-react";
import { setBundleFlags, setProductFlags } from "@/app/admin/actions/catalogue";
import { btnPrimary, card } from "@/components/admin/styles";
import { EmptyState, Switch, useRun } from "@/components/admin/ui";
import { formatNaira } from "@/lib/format";

export type CatalogueRow = {
  id: string;
  name: string;
  slug: string;
  image_url: string | null;
  price: number;
  compare_at_price: number | null;
  badge: string | null;
  detail: string;
  is_active: boolean;
  out_of_stock: boolean;
};

/** Products / bundles table with quick Visible and Out-of-stock switches. */
export default function CatalogueList({ kind, rows }: { kind: "product" | "bundle"; rows: CatalogueRow[] }) {
  const router = useRouter();
  const { pending, run } = useRun();
  const base = kind === "product" ? "/admin/products" : "/admin/bundles";
  const noun = kind === "product" ? "product" : "bundle";
  const flag = (id: string, flags: { is_active?: boolean; out_of_stock?: boolean }) =>
    run(() => (kind === "product" ? setProductFlags(id, flags) : setBundleFlags(id, flags)), {
      success: "Saved",
      then: () => router.refresh(),
    });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-stone-500 dark:text-dark-100">
          {rows.length} {noun}
          {rows.length === 1 ? "" : "s"}
        </p>
        <Link href={`${base}/new`} className={btnPrimary}>
          <Plus className="h-4 w-4" /> New {noun}
        </Link>
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={Package} title={`No ${noun}s yet`} hint={`Create your first ${noun}.`} />
      ) : (
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-stone-400 border-b border-stone-100 dark:border-dark-500">
                <th className="px-4 py-3 font-medium">{kind === "product" ? "Product" : "Bundle"}</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium text-center">Visible</th>
                <th className="px-4 py-3 font-medium text-center">Out of stock</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className={`border-b last:border-0 border-stone-50 dark:border-dark-500 ${r.is_active ? "" : "opacity-60"}`}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl overflow-hidden bg-primary-50 shrink-0">
                        {r.image_url && (
                          // eslint-disable-next-line @next/next/no-img-element -- admin thumbnails
                          <img src={r.image_url} alt="" className="w-full h-full object-cover" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-stone-700 dark:text-dark-100 truncate">{r.name}</p>
                        <p className="text-xs text-stone-400 truncate">
                          /{r.slug} · {r.detail}
                        </p>
                      </div>
                      {r.badge && <span className="text-xs px-2 py-1 rounded-full bg-secondary-100 text-secondary-700 font-medium shrink-0">{r.badge}</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="font-semibold text-stone-700 dark:text-dark-100">{formatNaira(r.price)}</span>
                    {r.compare_at_price ? <span className="ml-2 text-xs text-stone-400 line-through">{formatNaira(r.compare_at_price)}</span> : null}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <Switch checked={r.is_active} disabled={pending} label={`${r.name} visible`} onChange={(v) => flag(r.id, { is_active: v })} />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <Switch checked={r.out_of_stock} disabled={pending} label={`${r.name} out of stock`} onChange={(v) => flag(r.id, { out_of_stock: v })} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`${base}/${r.id}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-200 dark:border-dark-500 text-xs text-stone-500 hover:border-primary-400 hover:text-primary-600"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
