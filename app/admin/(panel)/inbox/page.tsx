import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import InboxList, { type InboxEntry } from "@/components/admin/InboxList";
import { btnPrimary } from "@/components/admin/styles";
import { requireAdminPage } from "@/lib/server/admin-auth";

export const metadata: Metadata = { title: "Inbox" };

const TABS = [
  { key: "newsletter", label: "Newsletter" },
  { key: "wholesale", label: "Wholesale" },
  { key: "contact", label: "Contact" },
] as const;

export default async function InboxPage({ searchParams }: PageProps<"/admin/inbox">) {
  const { db } = await requireAdminPage();
  const { tab: raw } = await searchParams;
  const tab = TABS.find((t) => t.key === (Array.isArray(raw) ? raw[0] : raw))?.key ?? "newsletter";

  // Unhandled counts for the tab badges.
  const unhandled = async (table: string) => {
    const { count } = await db.from(table).select("id", { count: "exact", head: true }).eq("handled", false);
    return count ?? 0;
  };
  const [nNews, nWhole, nContact] = await Promise.all([
    unhandled("newsletter_subscribers"),
    unhandled("wholesale_inquiries"),
    unhandled("contact_messages"),
  ]);
  const counts = { newsletter: nNews, wholesale: nWhole, contact: nContact };

  let entries: InboxEntry[] = [];
  if (tab === "newsletter") {
    const { data, error } = await db.from("newsletter_subscribers").select("id, email, handled, created_at").order("created_at", { ascending: false }).limit(500);
    if (error) throw new Error(`newsletter: ${error.message}`);
    entries = (data ?? []).map((r) => ({ id: r.id, handled: r.handled, created_at: r.created_at, title: r.email, email: r.email }));
  } else if (tab === "wholesale") {
    const { data, error } = await db
      .from("wholesale_inquiries")
      .select("id, business_name, contact_name, email, phone, business_type, location, message, handled, created_at")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw new Error(`wholesale: ${error.message}`);
    entries = (data ?? []).map((r) => ({
      id: r.id,
      handled: r.handled,
      created_at: r.created_at,
      title: `${r.business_name} — ${r.contact_name}`,
      email: r.email,
      phone: r.phone,
      meta: [r.business_type, r.location].filter(Boolean).join(" · "),
      message: r.message,
    }));
  } else {
    const { data, error } = await db
      .from("contact_messages")
      .select("id, name, email, subject, message, handled, created_at")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw new Error(`contact: ${error.message}`);
    entries = (data ?? []).map((r) => ({
      id: r.id,
      handled: r.handled,
      created_at: r.created_at,
      title: r.subject ? `${r.name} — ${r.subject}` : r.name,
      email: r.email,
      message: r.message,
    }));
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav className="flex gap-2" aria-label="Inbox">
          {TABS.map((t) => (
            <Link
              key={t.key}
              href={`/admin/inbox?tab=${t.key}`}
              aria-current={tab === t.key ? "page" : undefined}
              className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
                tab === t.key ? "bg-stone-700 text-white border-stone-700" : "border-stone-200 dark:border-dark-500 text-stone-500 hover:border-stone-400 bg-white dark:bg-dark-600"
              }`}
            >
              {t.label}
              {counts[t.key] > 0 && <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-accent-500 text-white text-[10px]">{counts[t.key]}</span>}
            </Link>
          ))}
        </nav>
        {tab === "newsletter" && (
          <a href="/admin/inbox/export" className={btnPrimary}>
            <Download className="h-4 w-4" /> Export CSV
          </a>
        )}
      </div>
      <InboxList kind={tab} entries={entries} />
    </div>
  );
}
