"use client";

import { useState } from "react";
import { type TrackedOrder, trackOrder } from "@/app/actions/track";
import StatusTracker from "@/components/checkout/StatusTracker";
import { ArrowRightIcon } from "@/components/icons";

const label = "block text-sm font-medium text-dark-600 dark:text-dark-100 mb-1";

export default function TrackOrderForm() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setOrder(null);
    try {
      const res = await trackOrder({ order_number: orderNumber, phone });
      if (!res.ok) setError(res.message);
      else setOrder(res.data ?? null);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <form onSubmit={onSubmit} className="card p-8 mb-8 space-y-4">
        <div>
          <label htmlFor="track-number" className={label}>Order Number *</label>
          <input id="track-number" required maxLength={30} value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} className="input-field" placeholder="ZC-1001" />
        </div>
        <div>
          <label htmlFor="track-phone" className={label}>Phone Number *</label>
          <input id="track-phone" type="tel" required minLength={7} maxLength={25} autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="input-field" placeholder="080..." />
        </div>
        {error && (
          <p role="alert" className="text-red-500 text-sm">{error}</p>
        )}
        <button type="submit" disabled={busy} className="btn-primary w-full disabled:opacity-60">
          {busy ? "Checking..." : "Track Order"} <ArrowRightIcon className="h-4 w-4" />
        </button>
      </form>

      {order && (
        <div role="status">
          <p className="text-center text-dark-200 mb-4">
            Order <span className="font-mono font-bold text-primary-600">{order.order_number}</span>
          </p>
          {order.status === "cancelled" ? (
            <div className="card p-8 text-center">
              <h2 className="font-heading text-xl font-bold text-dark-600 mb-2">Order Cancelled</h2>
              <p className="text-dark-200">This order has been cancelled. Contact us if you have questions.</p>
            </div>
          ) : (
            <StatusTracker status={order.status} />
          )}
        </div>
      )}
    </>
  );
}
