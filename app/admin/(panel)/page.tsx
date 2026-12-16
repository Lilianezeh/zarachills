import type { Metadata } from "next";
import { BarChart3, Ban, CircleDollarSign, Clock, Mail, MessageSquare, Package, ShoppingCart, Store, TrendingUp } from "lucide-react";
import { card } from "@/components/admin/styles";
import { last7Days, topProducts, totalRevenue } from "@/lib/admin/stats";
import { formatNaira } from "@/lib/format";
import { requireAdminPage } from "@/lib/server/admin-auth";
import { fetchAll } from "@/lib/server/fetch-all";

export const metadata: Metadata = { title: "Overview" };

function StatCard({
  label,
  value,
  icon: Icon,
  color,
  bg,
  sub,
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
  color: string;
  bg: string;
  sub?: string;
}) {
  return (
    <div className={`${card} p-5 hover:shadow-md transition-shadow`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-stone-400 dark:text-dark-300 uppercase tracking-wide mb-1">{label}</p>
          <p className={`text-2xl font-bold font-heading ${color}`}>{value}</p>
          {sub && <p className="text-xs text-stone-400 dark:text-dark-300 mt-1">{sub}</p>}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${bg}`}>
          <Icon className={`h-5 w-5 ${color}`} />
        </div>
      </div>
    </div>
  );
}

export default async function OverviewPage() {
  const { db } = await requireAdminPage();

  const count = async (table: string) => {
    const { count: n, error } = await db.from(table).select("id", { count: "exact", head: true });
    if (error) throw new Error(`${table}: ${error.message}`);
    return n ?? 0;
  };

  const [orders, items, products, subscribers, inquiries, messages] = await Promise.all([
    fetchAll<{ id: string; total: number; status: string; payment_status: string; created_at: string }>((from, to) =>
      db.from("orders").select("id, total, status, payment_status, created_at").order("created_at", { ascending: false }).order("id").range(from, to),
    ),
    // Units sold per product from non-cancelled orders.
    fetchAll<{ name: string; unit_price: number; quantity: number; orders: { status: string } | { status: string }[] | null }>((from, to) =>
      db.from("order_items").select("name, unit_price, quantity, orders!inner(status)").order("id").range(from, to),
    ),
    count("products"),
    count("newsletter_subscribers"),
    count("wholesale_inquiries"),
    count("contact_messages"),
  ]);

  const sold = items.filter((i) => {
    const o = Array.isArray(i.orders) ? i.orders[0] : i.orders;
    return o?.status !== "cancelled";
  });
  const days = last7Days(orders);
  const max = Math.max(...days.map((d) => d.revenue), 1);
  const top = topProducts(sold);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Total Revenue" value={formatNaira(totalRevenue(orders))} icon={CircleDollarSign} color="text-emerald-600" bg="bg-emerald-50" sub="All time, excl. cancelled & refunded" />
        <StatCard label="Total Orders" value={orders.length} icon={ShoppingCart} color="text-blue-600" bg="bg-blue-50" />
        <StatCard label="Pending Orders" value={orders.filter((o) => o.status === "pending").length} icon={Clock} color="text-amber-600" bg="bg-amber-50" sub="Needs action" />
        <StatCard label="Cancelled" value={orders.filter((o) => o.status === "cancelled").length} icon={Ban} color="text-red-500" bg="bg-red-50" />
        <StatCard label="Products" value={products} icon={Package} color="text-violet-600" bg="bg-violet-50" />
        <StatCard label="Subscribers" value={subscribers} icon={Mail} color="text-pink-600" bg="bg-pink-50" />
        <StatCard label="Wholesale Inquiries" value={inquiries} icon={Store} color="text-orange-600" bg="bg-orange-50" />
        <StatCard label="Contact Messages" value={messages} icon={MessageSquare} color="text-teal-600" bg="bg-teal-50" />
      </div>

      <section className={`${card} p-6`} aria-labelledby="rev-heading">
        <div className="flex items-center gap-2 mb-6">
          <BarChart3 className="h-5 w-5 text-stone-400 dark:text-dark-300" />
          <h2 id="rev-heading" className="font-semibold text-stone-700 dark:text-dark-100">
            Revenue — Last 7 Days
          </h2>
        </div>
        <div className="flex items-end gap-1.5 sm:gap-2 h-48" role="img" aria-label={`Revenue for the last 7 days: ${days.map((d) => `${d.label} ${formatNaira(d.revenue)}`).join(", ")}`}>
          {days.map((d) => (
            <div key={d.date} className="flex-1 min-w-0 flex flex-col items-center justify-end gap-1 h-full">
              <p className="text-[10px] sm:text-xs text-stone-400 dark:text-dark-300 font-medium truncate max-w-full">{formatNaira(d.revenue)}</p>
              <div className="w-full relative group flex items-end" style={{ height: "7rem" }}>
                <div
                  className="w-full rounded-t-lg bg-gradient-to-t from-primary-500 to-primary-400 transition-all hover:from-primary-600 hover:to-primary-500 cursor-default"
                  style={{ height: `${Math.max((d.revenue / max) * 100, 3)}%` }}
                />
                <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-stone-800 text-white text-xs rounded-lg px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                  {d.orders} orders · {formatNaira(d.revenue)}
                </div>
              </div>
              <p className="text-xs text-stone-400 dark:text-dark-300">{d.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={`${card} p-6`}>
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="h-5 w-5 text-stone-400 dark:text-dark-300" />
          <h2 className="font-semibold text-stone-700 dark:text-dark-100">Top Selling Products</h2>
        </div>
        {top.length === 0 ? (
          <p className="text-stone-400 dark:text-dark-300 text-sm">No order data yet.</p>
        ) : (
          <ol className="space-y-3">
            {top.map((p, i) => (
              <li key={p.name} className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-primary-50 text-primary-600 text-xs font-bold flex items-center justify-center shrink-0">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-stone-700 dark:text-dark-100 truncate">{p.name}</p>
                  <p className="text-xs text-stone-400 dark:text-dark-300">{p.count} units sold</p>
                </div>
                <p className="text-sm font-semibold text-emerald-600">{formatNaira(p.revenue)}</p>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
