"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, MessageCircle, Package, Trash2 } from "lucide-react";
import { deleteOrder, getPaymentProofUrl, updateOrderStatus, updatePaymentStatus } from "@/app/admin/actions/orders";
import { ORDER_STATUS, btnDanger, btnGhost, card } from "@/components/admin/styles";
import { ConfirmDialog, Drawer, EmptyState, Spinner, useRun, useToast } from "@/components/admin/ui";
import { formatNaira } from "@/lib/format";
import { statusMessage } from "@/lib/order-status";
import { toIntlPhone } from "@/lib/phone";
import { type AdminOrder, PAYMENT_METHOD_LABEL, PAYMENT_STATUS_LABEL } from "@/lib/admin/types";

const dateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-NG", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });

function StatusPill({ status }: { status: AdminOrder["status"] }) {
  const s = ORDER_STATUS[status];
  return <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${s.color}`}>{s.short}</span>;
}

const selectCls =
  "border border-stone-200 dark:border-dark-500 bg-white dark:bg-dark-600 rounded-lg px-2 py-1.5 text-xs text-stone-600 dark:text-dark-100 focus:outline-none focus:border-primary-400";

export default function OrdersList({ orders }: { orders: AdminOrder[] }) {
  const router = useRouter();
  const toast = useToast();
  const { pending, run } = useRun();
  const [openId, setOpenId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<AdminOrder | null>(null);
  const [proofLoading, setProofLoading] = useState(false);
  const open = orders.find((o) => o.id === openId) ?? null;
  const whatsapp = open ? toIntlPhone(open.customer_phone) : null;

  const setStatus = (id: string, status: string) =>
    run(() => updateOrderStatus(id, status), { success: "Order status updated", then: () => router.refresh() });
  const setPayment = (id: string, status: string) =>
    run(() => updatePaymentStatus(id, status), { success: "Payment status updated", then: () => router.refresh() });

  const viewProof = async (id: string) => {
    setProofLoading(true);
    const res = await getPaymentProofUrl(id);
    setProofLoading(false);
    if (res.ok && res.data) window.open(res.data, "_blank", "noopener,noreferrer");
    else if (!res.ok) toast(res.message, "error");
  };

  if (orders.length === 0) return <EmptyState icon={Package} title="No orders found" hint="Try adjusting your filters." />;

  return (
    <>
      <ul className="space-y-2">
        {orders.map((o) => (
          <li key={o.id} className={`${card} overflow-hidden`}>
            <div className="p-4 flex flex-wrap items-center gap-3">
              <button
                onClick={() => setOpenId(o.id)}
                className="flex flex-1 flex-wrap items-center gap-3 text-left min-w-0"
                aria-label={`Open order ${o.order_number}`}
              >
                <div className="min-w-[140px]">
                  <p className="font-mono font-bold text-primary-600 text-sm">{o.order_number}</p>
                  <p className="text-xs text-stone-400 dark:text-dark-300 mt-0.5">{dateTime(o.created_at)}</p>
                </div>
                <div className="flex-1 min-w-[150px]">
                  <p className="font-medium text-stone-700 dark:text-dark-100 text-sm">{o.customer_name}</p>
                  <p className="text-xs text-stone-400 dark:text-dark-300 break-all">{o.customer_email}</p>
                </div>
                <div className="hidden sm:flex gap-1">
                  {o.items.slice(0, 3).map((it) => (
                    <div key={it.id} className="w-8 h-8 rounded-lg overflow-hidden bg-primary-50">
                      {it.image_url && (
                        // eslint-disable-next-line @next/next/no-img-element -- admin thumbnails
                        <img src={it.image_url} alt={it.name} className="w-full h-full object-cover" />
                      )}
                    </div>
                  ))}
                  {o.items.length > 3 && (
                    <div className="w-8 h-8 rounded-lg bg-stone-100 dark:bg-dark-500 flex items-center justify-center text-xs text-stone-400 font-medium">
                      +{o.items.length - 3}
                    </div>
                  )}
                </div>
                <div className="min-w-[90px] text-right">
                  <p className="font-bold text-stone-700 dark:text-dark-100 font-heading">{formatNaira(o.total)}</p>
                  <p className="text-xs text-stone-400 dark:text-dark-300 capitalize">{o.delivery_type}</p>
                </div>
              </button>
              <div className="flex items-center gap-2">
                <StatusPill status={o.status} />
                <select
                  aria-label={`Change status of ${o.order_number}`}
                  value={o.status}
                  disabled={pending}
                  onChange={(e) => setStatus(o.id, e.target.value)}
                  className={selectCls}
                >
                  {Object.entries(ORDER_STATUS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.short}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <Drawer open={!!open} title={open ? `Order ${open.order_number}` : ""} onClose={() => setOpenId(null)}>
        {open && (
          <div className="space-y-6 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-xs font-medium text-stone-500 mb-1">Order status</span>
                <select value={open.status} disabled={pending} onChange={(e) => setStatus(open.id, e.target.value)} className={`${selectCls} w-full py-2`}>
                  {Object.entries(ORDER_STATUS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.short}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-stone-500 mb-1">Payment status</span>
                <select value={open.payment_status} disabled={pending} onChange={(e) => setPayment(open.id, e.target.value)} className={`${selectCls} w-full py-2`}>
                  {Object.entries(PAYMENT_STATUS_LABEL).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {whatsapp ? (
              <a
                href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(statusMessage(open))}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`${btnGhost} w-full`}
              >
                <MessageCircle className="h-4 w-4" /> Message on WhatsApp
              </a>
            ) : (
              <p className="text-xs text-stone-400">This phone number cannot be used for WhatsApp.</p>
            )}

            <Section title="Customer">
              <Row k="Name" v={open.customer_name} />
              <Row k="Email" v={open.customer_email} />
              <Row k="Phone" v={open.customer_phone} />
              <Row k="Account" v={open.user_id ? "Signed-in customer" : "Guest"} />
            </Section>

            <Section title="Delivery">
              <Row k="Type" v={open.delivery_type === "home" ? "Home delivery" : "Pickup"} />
              <Row k="Address" v={open.delivery_address} />
              <Row k="State" v={open.delivery_state} />
              <Row k="Preferred date" v={open.preferred_date} />
              <Row k="Preferred time" v={open.preferred_time} />
            </Section>

            <Section title="Items">
              <ul className="space-y-3">
                {open.items.map((it) => (
                  <li key={it.id} className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-primary-50 shrink-0">
                      {it.image_url && (
                        // eslint-disable-next-line @next/next/no-img-element -- admin thumbnails
                        <img src={it.image_url} alt="" className="w-full h-full object-cover" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-stone-700 dark:text-dark-100">{it.name}</p>
                      <p className="text-xs text-stone-400">
                        {it.quantity} × {formatNaira(it.unit_price)}
                      </p>
                    </div>
                    <p className="font-semibold text-stone-700 dark:text-dark-100">{formatNaira(it.unit_price * it.quantity)}</p>
                  </li>
                ))}
              </ul>
              <div className="border-t border-stone-100 dark:border-dark-500 mt-4 pt-3 space-y-1.5">
                <Row k="Subtotal" v={formatNaira(open.subtotal)} />
                {open.discount > 0 && <Row k={`Discount${open.promo_code ? ` (${open.promo_code})` : ""}`} v={`-${formatNaira(open.discount)}`} />}
                <Row k="Delivery fee" v={formatNaira(open.delivery_fee)} />
                <div className="flex justify-between font-heading font-bold text-base pt-1">
                  <span>Total</span>
                  <span className="text-primary-600">{formatNaira(open.total)}</span>
                </div>
              </div>
            </Section>

            <Section title="Payment">
              <Row k="Method" v={PAYMENT_METHOD_LABEL[open.payment_method]} />
              <Row k="Status" v={PAYMENT_STATUS_LABEL[open.payment_status]} />
              <Row k="Transaction ref" v={open.payment_ref} />
              <Row k="Promo code" v={open.promo_code} />
              {open.has_proof && (
                <button className={`${btnGhost} mt-2`} onClick={() => viewProof(open.id)} disabled={proofLoading}>
                  {proofLoading ? <Spinner /> : <ExternalLink className="h-4 w-4" />} View payment proof
                </button>
              )}
              {open.payment_method === "bank" && !open.has_proof && <p className="text-xs text-stone-400 mt-2">No payment proof uploaded.</p>}
            </Section>

            {open.notes && (
              <Section title="Notes">
                <p className="whitespace-pre-wrap text-stone-600 dark:text-dark-100">{open.notes}</p>
              </Section>
            )}

            <Section title="Dates">
              <Row k="Placed" v={dateTime(open.created_at)} />
              <Row k="Last updated" v={dateTime(open.updated_at)} />
            </Section>

            <button className={`${btnDanger} w-full`} onClick={() => setConfirm(open)}>
              <Trash2 className="h-4 w-4" /> Delete order
            </button>
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        open={!!confirm}
        title="Delete this order?"
        message={
          <>
            Order <strong>{confirm?.order_number}</strong> from {confirm?.customer_name} will be permanently deleted. This cannot be undone.
          </>
        }
        pending={pending}
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          if (!confirm) return;
          run(() => deleteOrder(confirm.id), {
            success: "Order deleted",
            then: () => {
              setConfirm(null);
              setOpenId(null);
              router.refresh();
            },
          });
        }}
      />
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-400 mb-2">{title}</h3>
      <div className="space-y-1.5">{children}</div>
    </section>
  );
}

function Row({ k, v }: { k: string; v: string | null | undefined }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-stone-400 shrink-0">{k}</span>
      <span className="text-stone-700 dark:text-dark-100 font-medium text-right break-words min-w-0">{v || "—"}</span>
    </div>
  );
}
