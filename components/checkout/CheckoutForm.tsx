"use client";

import SiteImage from "@/components/SiteImage";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeftIcon,
  BanknoteIcon,
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  CreditCardIcon,
  LockIcon,
  ShieldCheckIcon,
  StoreIcon,
  TruckIcon,
} from "@/components/icons";
import BankTransferPanel from "@/components/checkout/BankTransferPanel";
import { analyticsEnabled, trackBeginCheckout, trackPurchase } from "@/lib/analytics";
import { useCart } from "@/lib/cart";
import { formatNaira } from "@/lib/format";
import { computeTotals } from "@/lib/pricing";
import { DELIVERY_TIME_SLOTS } from "@/lib/site";
import { createClient } from "@/lib/supabase/client";
import type { PaystackParams } from "@/lib/server/payments";

export type CheckoutSettings = {
  home_delivery_fee: number;
  pickup_address: string | null;
  bank_name: string | null;
  bank_account_number: string | null;
  bank_account_name: string | null;
  whatsapp_number: string | null;
};

type PaymentMethod = "card" | "bank" | "cod";

type CreatedOrder = {
  order_id: string;
  order_number: string;
  token: string;
  total: number;
  paystack: PaystackParams | null;
  proof_url: string | null;
  whatsapp_number: string | null;
};

type PaystackPopup = {
  setup: (options: {
    key: string;
    email: string;
    amount: number;
    currency: string;
    ref: string;
    metadata: { order_id: string };
    callback: (response: { reference: string }) => void;
    onClose: () => void;
  }) => { openIframe: () => void };
};

declare global {
  interface Window {
    PaystackPop?: PaystackPopup;
  }
}

const MAX_PROOF_BYTES = 10 * 1024 * 1024;
const PROOF_TYPES = ["image/jpeg", "image/png", "image/webp"];

function loadPaystackScript(): Promise<PaystackPopup> {
  return new Promise((resolve, reject) => {
    if (window.PaystackPop) return resolve(window.PaystackPop);
    const script = document.createElement("script");
    script.src = "https://js.paystack.co/v1/inline.js";
    script.async = true;
    script.onload = () => (window.PaystackPop ? resolve(window.PaystackPop) : reject(new Error("Paystack unavailable")));
    script.onerror = () => reject(new Error("Could not load Paystack"));
    document.head.appendChild(script);
  });
}

const optionClass = (selected: boolean) =>
  selected ? "border-primary-500 bg-primary-50" : "border-gray-200 hover:border-primary-200";

export default function CheckoutForm({ settings }: { settings: CheckoutSettings }) {
  const { ready, items, subtotal, discount, promo, clearCart, syncPrices } = useCart();
  const router = useRouter();
  const [form, setForm] = useState({
    customer_name: "",
    customer_email: "",
    customer_phone: "",
    delivery_type: "home" as "home" | "pickup",
    delivery_address: "",
    delivery_date: "",
    delivery_time: DELIVERY_TIME_SLOTS[0] as string,
    notes: "",
    payment_method: "card" as PaymentMethod,
  });
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [transferRef, setTransferRef] = useState("");
  const [status, setStatus] = useState<"info" | "processing" | "done">("info");
  const [error, setError] = useState<string | null>(null);
  // A card order that was created but not paid yet (popup closed): retry without making a second order.
  const pending = useRef<{ order: CreatedOrder; fingerprint: string } | null>(null);

  // begin_checkout once per visit, when the saved cart has loaded and is not empty.
  const checkoutTracked = useRef(false);
  useEffect(() => {
    if (checkoutTracked.current || !ready || items.length === 0) return;
    checkoutTracked.current = true;
    trackBeginCheckout(items, subtotal);
  }, [ready, items, subtotal]);

  if (!ready) return <div className="pt-20 min-h-screen" />;

  if (items.length === 0 && status !== "done") {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-dark-600 mb-4">Your cart is empty</p>
          <Link href="/shop" className="btn-primary">
            Shop Now
          </Link>
        </div>
      </div>
    );
  }

  // Display totals only. The server recomputes everything from the database.
  const totals = computeTotals({
    lines: items.map((i) => ({ unit_price: i.price, quantity: i.quantity })),
    promo,
    deliveryType: form.delivery_type,
    homeDeliveryFee: settings.home_delivery_fee,
  });
  const deliveryFee = totals.delivery_fee;
  const orderTotal = totals.total;

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((f) => ({ ...f, [key]: value }));

  const confirmationUrl = (o: CreatedOrder) => `/order-confirmation/${o.order_id}?t=${encodeURIComponent(o.token)}`;

  /** `purchased`: false for a card payment that Paystack has not confirmed. */
  const finish = (order: CreatedOrder, purchased = true) => {
    if (purchased) trackPurchase(order.order_number, items, order.total);
    setStatus("done");
    clearCart();
    // With analytics on, load the confirmation page fresh: its address holds a secret token, and a
    // page loaded this way never has the Google or Meta scripts in it.
    if (analyticsEnabled) window.location.assign(confirmationUrl(order));
    else router.push(confirmationUrl(order));
  };

  const openPaystack = async (order: CreatedOrder, params: PaystackParams) => {
    const Paystack = await loadPaystackScript();
    const handler = Paystack.setup({
      key: params.publicKey,
      email: params.email,
      amount: params.amount,
      currency: "NGN",
      ref: params.reference,
      metadata: { order_id: params.orderId },
      callback: (response) => {
        // The popup says it worked; the server asks Paystack to confirm before marking the order paid.
        setStatus("processing");
        let paid = false;
        fetch("/api/paystack/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reference: response.reference }),
        })
          .then((res) => {
            paid = res.ok;
          })
          .catch(() => {})
          .finally(() => {
            // The confirmation page shows "payment pending" until the webhook/verify has settled.
            pending.current = null;
            finish(order, paid);
          });
      },
      onClose: () => {
        setStatus("info");
        setError("Payment was not completed. Your order is saved. Press Place Order to try again.");
      },
    });
    handler.openIframe();
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (form.delivery_type === "home" && !form.delivery_address) {
      setError("Please enter your delivery address");
      return;
    }
    if (form.payment_method === "bank") {
      if (!proofFile) {
        setError("Please upload your transfer screenshot before placing the order");
        return;
      }
      if (!PROOF_TYPES.includes(proofFile.type) || proofFile.size > MAX_PROOF_BYTES) {
        setError("Please choose a JPG, PNG, or WebP image under 10 MB");
        return;
      }
    }

    setStatus("processing");

    const fingerprint = JSON.stringify([form, items.map((i) => [i.id, i.quantity]), promo?.code, transferRef]);
    try {
      // Card retry on the same, unchanged order.
      if (form.payment_method === "card" && pending.current?.fingerprint === fingerprint) {
        const res = await fetch("/api/paystack/init", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ order_id: pending.current.order.order_id, token: pending.current.order.token }),
        });
        if (res.ok) {
          await openPaystack(pending.current.order, (await res.json()) as PaystackParams);
          return;
        }
        pending.current = null; // already paid or gone: fall through and place a fresh order
      }

      let proofPath: string | undefined;
      if (form.payment_method === "bank" && proofFile) {
        // Direct upload to the private payment-proofs bucket (the server re-checks type and size when the order is placed).
        proofPath = `${crypto.randomUUID()}/${proofFile.name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(-100)}`;
        const { error: uploadError } = await createClient()
          .storage.from("payment-proofs")
          .upload(proofPath, proofFile, { contentType: proofFile.type, upsert: false });
        if (uploadError) {
          setError("We could not save your transfer proof. Please try again.");
          setStatus("info");
          return;
        }
      }

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: form.customer_name,
          customer_email: form.customer_email,
          customer_phone: form.customer_phone,
          delivery_type: form.delivery_type,
          delivery_address: form.delivery_address,
          preferred_date: form.delivery_date,
          preferred_time: form.delivery_time,
          notes: form.notes,
          payment_method: form.payment_method,
          promo_code: promo?.code ?? "",
          transfer_reference: form.payment_method === "bank" ? transferRef : "",
          proof_path: proofPath,
          expected_total: orderTotal,
          items: items.map((i) => ({ id: i.id, type: i.type, quantity: i.quantity })),
        }),
      });
      const body = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (res.status === 409 && body.code === "price_changed") {
          syncPrices(body.items ?? []);
        }
        setError(body.error || "Failed to place order. Please try again.");
        setStatus("info");
        return;
      }

      const order = body as CreatedOrder;

      if (form.payment_method === "card" && order.paystack) {
        pending.current = { order, fingerprint };
        await openPaystack(order, order.paystack);
        return;
      }

      if (form.payment_method === "bank" && order.proof_url) {
        const summary = items
          .map((it, i) => `${i + 1}. ${it.name} x${it.quantity} — ${formatNaira(it.price * it.quantity)}`)
          .join("\n");
        const message = [
          "Please confirm my order",
          "",
          "Store: Zarachills Organic Blends",
          `Order: ${order.order_number}`,
          `Customer: ${form.customer_name}`,
          `Phone: ${form.customer_phone}`,
          "",
          "Items:",
          summary,
          "",
          `Delivery: ${form.delivery_type}${form.delivery_address ? ` — ${form.delivery_address}` : ""}`,
          `Total: ${formatNaira(order.total)}`,
          `Transaction reference: ${transferRef.trim() || "Not provided"}`,
          "",
          `Transfer proof: ${order.proof_url}`,
          "",
          "I have completed payment and uploaded the transfer proof. Please verify and confirm my order.",
        ].join("\n");
        if (order.whatsapp_number) {
          window.open(
            `https://wa.me/${order.whatsapp_number}?text=${encodeURIComponent(message)}`,
            "_blank",
            "noopener,noreferrer",
          );
        }
      }

      finish(order);
    } catch (err) {
      console.error(err);
      setError("Failed to place order. Please try again.");
      setStatus("info");
    }
  };

  return (
    <div className="pt-20 min-h-screen container-x py-12 bg-gradient-to-b from-primary-50/20 to-white dark:from-dark-600 dark:to-dark-700">
      <Link
        href="/cart"
        className="flex items-center gap-2 text-dark-200 hover:text-primary-600 mb-8 transition-colors"
      >
        <ArrowLeftIcon className="h-4 w-4" /> Back to Cart
      </Link>
      <h1 className="font-heading text-3xl md:text-4xl font-bold text-dark-600 mb-8">Checkout</h1>
      <form onSubmit={onSubmit} className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <h2 className="font-heading text-lg font-bold text-dark-600 mb-4">Contact Information</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-dark-600 mb-1">Full Name *</label>
                <input
                  required
                  value={form.customer_name}
                  onChange={(e) => set("customer_name", e.target.value)}
                  className="input-field"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-dark-600 mb-1">Phone *</label>
                <input
                  required
                  value={form.customer_phone}
                  onChange={(e) => set("customer_phone", e.target.value)}
                  className="input-field"
                  placeholder="080..."
                />
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-dark-600 mb-1">Email *</label>
              <input
                type="email"
                required
                value={form.customer_email}
                onChange={(e) => set("customer_email", e.target.value)}
                className="input-field"
                placeholder="you@email.com"
              />
            </div>
          </div>

          <div className="card p-6">
            <h2 className="font-heading text-lg font-bold text-dark-600 mb-4">Delivery Options</h2>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <button
                type="button"
                onClick={() => set("delivery_type", "home")}
                className={`p-4 rounded-2xl border-2 transition-all text-left ${optionClass(form.delivery_type === "home")}`}
              >
                <TruckIcon className="h-6 w-6 text-primary-500 mb-2" />
                <p className="font-semibold text-dark-600">Home Delivery</p>
                <p className="text-sm text-dark-200">Delivered to your address</p>
              </button>
              <button
                type="button"
                onClick={() => set("delivery_type", "pickup")}
                className={`p-4 rounded-2xl border-2 transition-all text-left ${optionClass(form.delivery_type === "pickup")}`}
              >
                <StoreIcon className="h-6 w-6 text-primary-500 mb-2" />
                <p className="font-semibold text-dark-600">Pickup</p>
                <p className="text-sm text-dark-200">Collect from our store</p>
                {settings.pickup_address && <p className="text-xs text-dark-200 mt-1">{settings.pickup_address}</p>}
              </button>
            </div>
            {form.delivery_type === "home" && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-dark-600 mb-1">Delivery Address *</label>
                <textarea
                  required
                  rows={3}
                  value={form.delivery_address}
                  onChange={(e) => set("delivery_address", e.target.value)}
                  className="input-field resize-none"
                  placeholder="Street address, city, state"
                />
              </div>
            )}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-dark-600 mb-1">
                  <CalendarIcon className="h-3 w-3 inline mr-1" /> Preferred Date
                </label>
                <input
                  type="date"
                  value={form.delivery_date}
                  onChange={(e) => set("delivery_date", e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-dark-600 mb-1">
                  <ClockIcon className="h-3 w-3 inline mr-1" /> Preferred Time
                </label>
                <select
                  value={form.delivery_time}
                  onChange={(e) => set("delivery_time", e.target.value)}
                  className="input-field"
                >
                  {DELIVERY_TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="font-heading text-lg font-bold text-dark-600 mb-4">Payment Method</h2>
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => set("payment_method", "card")}
                className={`w-full p-4 rounded-2xl border-2 transition-all flex items-center gap-4 ${optionClass(form.payment_method === "card")}`}
              >
                <CreditCardIcon className="h-6 w-6 text-primary-500 shrink-0" />
                <div className="text-left flex-1">
                  <p className="font-semibold text-dark-600">Pay with Card</p>
                  <p className="text-sm text-dark-200">Visa, Mastercard, Verve</p>
                </div>
                {form.payment_method === "card" && <CheckIcon className="h-5 w-5 text-primary-500 shrink-0" />}
              </button>
              {form.payment_method === "card" && (
                // No card fields on our site: card details are typed into Paystack's popup only.
                <div className="mt-4 bg-stone-50 border border-stone-200 rounded-2xl p-4">
                  <div className="flex items-center gap-1.5 text-xs text-stone-400">
                    <ShieldCheckIcon className="h-3.5 w-3.5 text-primary-500" />
                    You will enter your card details in Paystack&apos;s secure payment window. We never see or store them.
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => set("payment_method", "bank")}
                className={`w-full p-4 rounded-2xl border-2 transition-all flex items-center gap-4 ${optionClass(form.payment_method === "bank")}`}
              >
                <BanknoteIcon className="h-6 w-6 text-primary-500 shrink-0" />
                <div className="text-left flex-1">
                  <p className="font-semibold text-dark-600">Bank Transfer</p>
                  <p className="text-sm text-dark-200">Transfer directly to our account</p>
                </div>
                {form.payment_method === "bank" && <CheckIcon className="h-5 w-5 text-primary-500 shrink-0" />}
              </button>
              {form.payment_method === "bank" && (
                <BankTransferPanel
                  bankName={settings.bank_name}
                  accountNumber={settings.bank_account_number}
                  accountName={settings.bank_account_name}
                  proofFile={proofFile}
                  onProofChange={setProofFile}
                />
              )}
              {form.payment_method === "bank" && (
                <div className="mt-3">
                  <label className="block text-sm font-medium text-dark-600 mb-1">
                    Transaction reference <span className="font-normal text-dark-200">(Optional)</span>
                  </label>
                  <input
                    value={transferRef}
                    onChange={(e) => setTransferRef(e.target.value)}
                    className="input-field"
                    placeholder="e.g. transfer reference number"
                    maxLength={100}
                  />
                </div>
              )}

              <button
                type="button"
                onClick={() => set("payment_method", "cod")}
                className={`w-full p-4 rounded-2xl border-2 transition-all flex items-center gap-4 ${optionClass(form.payment_method === "cod")}`}
              >
                <BanknoteIcon className="h-6 w-6 text-primary-500 shrink-0" />
                <div className="text-left flex-1">
                  <p className="font-semibold text-dark-600">Cash on Delivery</p>
                  <p className="text-sm text-dark-200">Pay when you receive your order</p>
                </div>
                {form.payment_method === "cod" && <CheckIcon className="h-5 w-5 text-primary-500 shrink-0" />}
              </button>
            </div>
          </div>

          <div className="card p-6">
            <label className="block text-sm font-medium text-dark-600 mb-1">Order Notes (Optional)</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => set("notes", e.target.value)}
              className="input-field resize-none"
              placeholder="Any special instructions..."
            />
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <h2 className="font-heading text-xl font-bold text-dark-600 mb-6">Your Order</h2>
            <div className="space-y-3 mb-6 max-h-64 overflow-y-auto">
              {items.map((item) => (
                <div key={item.id} className="flex gap-3">
                  <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-primary-50 shrink-0">
                    <SiteImage src={item.image_url} alt={item.name} fill sizes="64px" className="object-cover" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm text-dark-600">{item.name}</p>
                    <p className="text-xs text-dark-200">Qty: {item.quantity}</p>
                    <p className="text-sm font-semibold text-primary-600">{formatNaira(item.price * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-2 mb-6 border-t border-gray-100 pt-4">
              <div className="flex justify-between text-dark-200 text-sm">
                <span>Subtotal</span>
                <span>{formatNaira(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-primary-600 text-sm">
                  <span>Discount {promo && `(${promo.code})`}</span>
                  <span>-{formatNaira(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-dark-200 text-sm">
                <span>Delivery</span>
                <span>{deliveryFee > 0 ? formatNaira(deliveryFee) : "Free"}</span>
              </div>
              <div className="flex justify-between items-baseline border-t border-gray-100 pt-2">
                <span className="font-heading font-bold text-dark-600">Total</span>
                <span className="font-heading font-bold text-xl text-primary-600">{formatNaira(orderTotal)}</span>
              </div>
            </div>
            {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
            <button type="submit" disabled={status === "processing"} className="btn-primary w-full">
              {status === "processing" ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />{" "}
                  Processing...
                </>
              ) : (
                <>
                  <LockIcon className="h-4 w-4" /> Place Order
                </>
              )}
            </button>
            <div className="flex items-center justify-center gap-2 mt-4 text-xs text-dark-200">
              <ShieldCheckIcon className="h-3 w-3" /> Secure SSL encrypted checkout
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
