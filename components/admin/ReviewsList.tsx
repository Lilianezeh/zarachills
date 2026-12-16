"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Star, Trash2, Undo2 } from "lucide-react";
import { deleteReview, setReviewApproved } from "@/app/admin/actions/content";
import { card } from "@/components/admin/styles";
import { ConfirmDialog, EmptyState, useRun } from "@/components/admin/ui";

export type ReviewRow = {
  id: string;
  product: string;
  name: string;
  location: string | null;
  rating: number;
  body: string | null;
  approved: boolean;
  created_at: string;
};

export default function ReviewsList({ reviews }: { reviews: ReviewRow[] }) {
  const router = useRouter();
  const { pending, run } = useRun();
  const [filter, setFilter] = useState<"pending" | "approved" | "all">("pending");
  const [confirm, setConfirm] = useState<ReviewRow | null>(null);
  const shown = reviews.filter((r) => filter === "all" || (filter === "approved" ? r.approved : !r.approved));
  const pendingCount = reviews.filter((r) => !r.approved).length;

  return (
    <div className="space-y-4">
      <div className="flex gap-2" role="tablist" aria-label="Review filter">
        {(
          [
            ["pending", `Awaiting approval (${pendingCount})`],
            ["approved", "Approved"],
            ["all", "All"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            role="tab"
            aria-selected={filter === key}
            onClick={() => setFilter(key)}
            className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
              filter === key ? "bg-stone-700 text-white border-stone-700" : "border-stone-200 dark:border-dark-500 text-stone-500 hover:border-stone-400 bg-white dark:bg-dark-600"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <EmptyState icon={Star} title="No reviews here" hint={filter === "pending" ? "New customer reviews wait here until you approve them." : undefined} />
      ) : (
        <ul className="space-y-3">
          {shown.map((r) => (
            <li key={r.id} className={`${card} p-4`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-1 mb-1" aria-label={`${r.rating} out of 5`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} className={`h-4 w-4 ${n <= r.rating ? "fill-secondary-500 text-secondary-500" : "text-stone-300"}`} />
                    ))}
                    <span
                      className={`ml-2 text-xs px-2 py-0.5 rounded-full border ${r.approved ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}
                    >
                      {r.approved ? "Approved" : "Pending"}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-stone-700 dark:text-dark-100">
                    {r.name}
                    {r.location ? <span className="text-stone-400 font-normal"> · {r.location}</span> : null}
                  </p>
                  <p className="text-xs text-stone-400">
                    on {r.product} · {new Date(r.created_at).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}
                  </p>
                  {r.body && <p className="text-sm text-stone-600 dark:text-dark-100 mt-2 whitespace-pre-wrap">{r.body}</p>}
                </div>
                <div className="flex gap-2">
                  <button
                    disabled={pending}
                    onClick={() => run(() => setReviewApproved(r.id, !r.approved), { success: r.approved ? "Review hidden" : "Review approved", then: () => router.refresh() })}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium ${
                      r.approved ? "border border-stone-200 text-stone-500 hover:border-stone-400" : "bg-emerald-500 hover:bg-emerald-600 text-white"
                    }`}
                  >
                    {r.approved ? <Undo2 className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
                    {r.approved ? "Unapprove" : "Approve"}
                  </button>
                  <button onClick={() => setConfirm(r)} aria-label="Delete review" className="inline-flex items-center px-2.5 py-1.5 rounded-lg border border-stone-200 text-stone-400 hover:border-red-300 hover:text-red-500">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={!!confirm}
        title="Delete this review?"
        message={`The review from ${confirm?.name ?? ""} will be permanently deleted.`}
        pending={pending}
        onCancel={() => setConfirm(null)}
        onConfirm={() =>
          confirm &&
          run(() => deleteReview(confirm.id), {
            success: "Review deleted",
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
