"use client";

import { useRouter } from "next/navigation";
import { Check, Inbox as InboxIcon, Mail, Phone } from "lucide-react";
import { setHandled } from "@/app/admin/actions/inbox-settings";
import { card } from "@/components/admin/styles";
import { EmptyState, useRun } from "@/components/admin/ui";

export type InboxEntry = {
  id: string;
  handled: boolean;
  created_at: string;
  title: string;
  email: string;
  phone?: string | null;
  meta?: string | null;
  message?: string | null;
};

const when = (iso: string) => new Date(iso).toLocaleString("en-NG", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export default function InboxList({ kind, entries }: { kind: "newsletter" | "wholesale" | "contact"; entries: InboxEntry[] }) {
  const router = useRouter();
  const { pending, run } = useRun();

  if (entries.length === 0) return <EmptyState icon={InboxIcon} title="Nothing here yet" />;

  return (
    <ul className="space-y-2">
      {entries.map((e) => (
        <li key={e.id} className={`${card} p-4 ${e.handled ? "opacity-70" : ""}`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="font-medium text-stone-700 dark:text-dark-100">{e.title}</p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-500 mt-1">
                <a href={`mailto:${e.email}`} className="inline-flex items-center gap-1 hover:text-primary-600 break-all">
                  <Mail className="h-3.5 w-3.5" /> {e.email}
                </a>
                {e.phone && (
                  <a href={`tel:${e.phone}`} className="inline-flex items-center gap-1 hover:text-primary-600">
                    <Phone className="h-3.5 w-3.5" /> {e.phone}
                  </a>
                )}
                {e.meta && <span>{e.meta}</span>}
                <span className="text-stone-400">{when(e.created_at)}</span>
              </div>
              {e.message && <p className="text-sm text-stone-600 dark:text-dark-100 mt-3 whitespace-pre-wrap break-words">{e.message}</p>}
            </div>
            <button
              disabled={pending}
              aria-pressed={e.handled}
              onClick={() => run(() => setHandled(kind, e.id, !e.handled), { then: () => router.refresh() })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                e.handled ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "border-stone-200 dark:border-dark-500 text-stone-500 hover:border-primary-400 hover:text-primary-600"
              }`}
            >
              <Check className="h-3.5 w-3.5" /> {e.handled ? "Handled" : "Mark handled"}
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
