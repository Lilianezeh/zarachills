import type { Metadata } from "next";
import Link from "next/link";
import { Download, Search } from "lucide-react";
import OrdersList from "@/components/admin/OrdersList";
import { ORDER_STATUS, btnGhost, card, inputCls } from "@/components/admin/styles";
import { dateParam, dayRange } from "@/lib/admin/order-filters";
import { searchTerm } from "@/lib/admin/text";
import type { AdminOrder } from "@/lib/admin/types";
import { requireAdminPage } from "@/lib/server/admin-auth";

export const metadata: Metadata = { title: "Orders" };

const PAGE_SIZE = 25;
const STATUSES = ["pending", "processing", "delivered", "cancelled"] as const;
type Status = (typeof STATUSES)[number];

export default async function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  const { db } = await requireAdminPage();
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const status = STATUSES.find((s) => s === one(sp.status)) as Status | undefined;
  const q = searchTerm(one(sp.q));
  const from = dateParam(one(sp.from));
  const to = dateParam(one(sp.to));
  const { gte, lt } = dayRange(from, to);
  const page = Math.max(1, Number.parseInt(one(sp.page) ?? "1", 10) || 1);

  let query = db
    .from("orders")
    .select(
      "id, order_number, user_id, customer_name, customer_email, customer_phone, delivery_type, delivery_address, delivery_state, preferred_date, preferred_time, payment_method, payment_status, payment_ref, proof_path, promo_code, subtotal, discount, delivery_fee, total, status, notes, created_at, updated_at, order_items(id, name, unit_price, quantity, products(image_url), bundles(image_url))",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (status) query = query.eq("status", status);
  if (gte) query = query.gte("created_at", gte);
  if (lt) query = query.lt("created_at", lt);
  if (q) query = query.or(`order_number.ilike.%${q}%,customer_name.ilike.%${q}%,customer_email.ilike.%${q}%`);

  const countFor = async (s?: Status) => {
    let c = db.from("orders").select("id", { count: "exact", head: true });
    if (s) c = c.eq("status", s);
    if (gte) c = c.gte("created_at", gte);
    if (lt) c = c.lt("created_at", lt);
    const { count } = await c;
    return count ?? 0;
  };

  const [{ data, error, count }, all, ...perStatus] = await Promise.all([query, countFor(), ...STATUSES.map(countFor)]);
  if (error) throw new Error(`orders: ${error.message}`);

  type Row = Omit<AdminOrder, "items" | "has_proof"> & {
    proof_path: string | null;
    order_items: {
      id: string;
      name: string;
      unit_price: number;
      quantity: number;
      products: { image_url: string | null } | { image_url: string | null }[] | null;
      bundles: { image_url: string | null } | { image_url: string | null }[] | null;
    }[];
  };
  const first = <T,>(v: T | T[] | null) => (Array.isArray(v) ? (v[0] ?? null) : v);
  const orders: AdminOrder[] = ((data ?? []) as unknown as Row[]).map(({ order_items, proof_path, ...o }) => ({
    ...o,
    has_proof: !!proof_path,
    items: order_items.map((i) => ({
      id: i.id,
      name: i.name,
      unit_price: i.unit_price,
      quantity: i.quantity,
      image_url: first(i.products)?.image_url ?? first(i.bundles)?.image_url ?? null,
    })),
  }));

  const pages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));
  const href = (over: { status?: string; page?: number }) => {
    const p = new URLSearchParams();
    const s = "status" in over ? over.status : status;
    if (s) p.set("status", s);
    if (q) p.set("q", q);
    if (from) p.set("from", from);
    if (to) p.set("to", to);
    if (over.page && over.page > 1) p.set("page", String(over.page));
    const str = p.toString();
    return `/admin/orders${str ? `?${str}` : ""}`;
  };

  const tiles: { key: Status | undefined; label: string; n: number }[] = [
    { key: undefined, label: "All Orders", n: all },
    ...STATUSES.map((s, i) => ({ key: s, label: ORDER_STATUS[s].short, n: perStatus[i] })),
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {tiles.map((t) => (
          <Link
            key={t.label}
            href={href({ status: t.key, page: 1 })}
            aria-current={status === t.key ? "true" : undefined}
            className={`p-3 rounded-xl border text-left transition-all ${
              status === t.key
                ? "border-primary-400 bg-primary-50 dark:bg-primary-500/10"
                : "border-stone-100 dark:border-dark-500 bg-white dark:bg-dark-600 hover:border-stone-300"
            }`}
          >
            <p className="text-xs text-stone-400 dark:text-dark-300 uppercase tracking-wide">{t.label}</p>
            <p className="text-xl font-bold font-heading text-stone-700 dark:text-dark-100 mt-0.5">{t.n}</p>
          </Link>
        ))}
      </div>

      <form key={href({})} action="/admin/orders" className={`${card} p-4 flex flex-wrap gap-3 items-center`}>
        {status && <input type="hidden" name="status" value={status} />}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search order #, name, email..."
            aria-label="Search orders"
            className={`${inputCls} pl-9`}
          />
        </div>
        <label className="flex items-center gap-2 text-xs text-stone-400">
          From
          <input type="date" name="from" defaultValue={from} className={`${inputCls} w-auto`} />
        </label>
        <label className="flex items-center gap-2 text-xs text-stone-400">
          To
          <input type="date" name="to" defaultValue={to} className={`${inputCls} w-auto`} />
        </label>
        <button className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-xl text-sm font-medium transition-colors">Search</button>
        {/* Submits the same fields to the export route, so the file matches what is chosen here. */}
        <button formAction="/admin/orders/export" className={btnGhost}>
          <Download className="h-4 w-4" /> Export CSV
        </button>
        {(q || status || from || to) && (
          <Link href="/admin/orders" className="text-sm text-stone-500 hover:text-primary-600">
            Clear
          </Link>
        )}
      </form>

      <OrdersList orders={orders} />

      {pages > 1 && (
        <nav className="flex items-center justify-between text-sm text-stone-500" aria-label="Pagination">
          {page > 1 ? (
            <Link className="px-3 py-2 rounded-xl border border-stone-200 hover:border-stone-400" href={href({ page: page - 1 })}>
              ← Newer
            </Link>
          ) : (
            <span />
          )}
          <span>
            Page {page} of {pages}
          </span>
          {page < pages ? (
            <Link className="px-3 py-2 rounded-xl border border-stone-200 hover:border-stone-400" href={href({ page: page + 1 })}>
              Older →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </div>
  );
}
