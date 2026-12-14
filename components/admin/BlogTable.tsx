"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileText, Pencil, Plus, Trash2 } from "lucide-react";
import { deletePost } from "@/app/admin/actions/content";
import { btnPrimary, card } from "@/components/admin/styles";
import { ConfirmDialog, EmptyState, useRun } from "@/components/admin/ui";

export type PostRow = { id: string; title: string; slug: string; category: string | null; featured: boolean; published_at: string | null };

const state = (p: PostRow) =>
  !p.published_at
    ? { label: "Draft", cls: "bg-stone-100 text-stone-500 border-stone-200" }
    : new Date(p.published_at) > new Date()
      ? { label: "Scheduled", cls: "bg-blue-50 text-blue-700 border-blue-200" }
      : { label: "Published", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" };

export default function BlogTable({ posts }: { posts: PostRow[] }) {
  const router = useRouter();
  const { pending, run } = useRun();
  const [confirm, setConfirm] = useState<PostRow | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-stone-500 dark:text-dark-100">
          {posts.length} post{posts.length === 1 ? "" : "s"}
        </p>
        <Link href="/admin/blog/new" className={btnPrimary}>
          <Plus className="h-4 w-4" /> New post
        </Link>
      </div>
      {posts.length === 0 ? (
        <EmptyState icon={FileText} title="No blog posts yet" />
      ) : (
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full text-sm min-w-[600px]">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-stone-400 border-b border-stone-100 dark:border-dark-500">
                <th className="px-4 py-3 font-medium">Post</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {posts.map((p) => {
                const s = state(p);
                return (
                  <tr key={p.id} className="border-b last:border-0 border-stone-50 dark:border-dark-500">
                    <td className="px-4 py-3">
                      <p className="font-medium text-stone-700 dark:text-dark-100">
                        {p.title} {p.featured && <span className="ml-1 text-xs px-2 py-0.5 rounded-full bg-secondary-100 text-secondary-700">Featured</span>}
                      </p>
                      <p className="text-xs text-stone-400">/blog/{p.slug}</p>
                    </td>
                    <td className="px-4 py-3 text-stone-500">{p.category ?? "—"}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium border ${s.cls}`}>{s.label}</span>
                    </td>
                    <td className="px-4 py-3 text-stone-500 whitespace-nowrap">
                      {p.published_at ? new Date(p.published_at).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <Link href={`/admin/blog/${p.id}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-200 dark:border-dark-500 text-xs text-stone-500 hover:border-primary-400 hover:text-primary-600">
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </Link>
                      <button onClick={() => setConfirm(p)} aria-label={`Delete ${p.title}`} className="ml-2 inline-flex items-center px-2.5 py-1.5 rounded-lg border border-stone-200 dark:border-dark-500 text-stone-400 hover:border-red-300 hover:text-red-500">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmDialog
        open={!!confirm}
        title="Delete this post?"
        message={
          <>
            <strong>{confirm?.title}</strong> will be permanently deleted.
          </>
        }
        pending={pending}
        onCancel={() => setConfirm(null)}
        onConfirm={() =>
          confirm &&
          run(() => deletePost(confirm.id), {
            success: "Post deleted",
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
