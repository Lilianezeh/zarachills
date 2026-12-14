"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRightIcon, CheckIcon, ClockIcon, CopyIcon, PackageIcon, TruckIcon } from "@/components/icons";
import { useCart } from "@/lib/cart";
import { formatNaira } from "@/lib/format";

export type ConfirmedOrder = {
  id: string;
  order_number: string;
  delivery_type: string;
  delivery_address: string | null;
  preferred_time: string | null;
  payment_method: string;
  payment_status: string;
  subtotal: number;
  discount: number;
  total: number;
  status: string;
  items: { name: string; price: number; quantity: number; image_url: string | null }[];
};

const PAYMENT_LABEL: Record<string, string> = { card: "card", bank: "bank", cod: "cod" };

export default function OrderConfirmationView({ order }: { order: ConfirmedOrder }) {
  const [copied, setCopied] = useState(false);
  const { clearCart } = useCart();

  // The order is placed; make sure a leftover cart is empty (e.g. the confirmation link opened again).
  useEffect(() => {
    if (order.payment_method !== "card" || order.payment_status === "paid") clearCart();
  }, [order.payment_method, order.payment_status, clearCart]);

  const copy = () => {
    navigator.clipboard.writeText(order.order_number);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const steps = [
    { icon: CheckIcon, label: "Confirmed", active: true },
    { icon: PackageIcon, label: "Processing", active: false },
    { icon: TruckIcon, label: "Delivered", active: false },
  ];

  return (
    <div className="pt-20 min-h-screen container-x py-12 max-w-2xl bg-gradient-to-b from-primary-50/20 to-white dark:from-dark-600 dark:to-dark-700">
      <div className="text-center mb-12">
        <div className="w-24 h-24 rounded-full bg-primary-100 flex items-center justify-center mx-auto mb-6 animate-scale-in">
          <CheckIcon className="h-12 w-12 text-primary-600" />
        </div>
        <h1 className="font-heading text-3xl md:text-4xl font-bold text-dark-600 mb-3">Order Confirmed!</h1>
        <p className="text-dark-200 text-lg mb-6">Thank you for your order. We&apos;ve sent a confirmation to your email.</p>
        <div className="inline-flex items-center gap-2 bg-primary-50 rounded-full px-4 py-2">
          <span className="text-sm text-dark-200">Order Number:</span>
          <span className="font-mono font-bold text-primary-600">{order.order_number}</span>
          <button onClick={copy} className="p-1 hover:bg-primary-100 rounded-full" aria-label="Copy order number">
            {copied ? (
              <CheckIcon className="h-3 w-3 text-primary-600" />
            ) : (
              <CopyIcon className="h-3 w-3 text-dark-200" />
            )}
          </button>
        </div>
      </div>

      <div className="card p-8 mb-8">
        <h2 className="font-heading text-xl font-bold text-dark-600 mb-6">Order Status</h2>
        <div className="flex items-center justify-between relative">
          <div className="absolute top-6 left-0 right-0 h-0.5 bg-gray-100" />
          <div className="absolute top-6 left-0 h-0.5 bg-primary-500 transition-all" style={{ width: "33%" }} />
          {steps.map((step) => (
            <div key={step.label} className="relative flex flex-col items-center gap-2 z-10">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  step.active ? "bg-primary-500 text-white" : "bg-gray-100 text-dark-200"
                }`}
              >
                <step.icon className="h-5 w-5" />
              </div>
              <span className={`text-sm font-medium ${step.active ? "text-primary-600" : "text-dark-200"}`}>
                {step.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-8 mb-8">
        <h2 className="font-heading text-xl font-bold text-dark-600 mb-6">Order Details</h2>
        <div className="space-y-3 mb-6">
          {order.items.map((item, i) => (
            <div key={i} className="flex gap-3 items-center">
              <div className="w-14 h-14 rounded-xl overflow-hidden bg-primary-50 shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element -- plain img, same as the old site */}
                <img src={item.image_url || undefined} alt={item.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-dark-600">{item.name}</p>
                <p className="text-sm text-dark-200">Qty: {item.quantity}</p>
              </div>
              <p className="font-semibold text-primary-600">{formatNaira(item.price * item.quantity)}</p>
            </div>
          ))}
        </div>
        <div className="border-t border-gray-100 pt-4 space-y-2">
          <div className="flex justify-between text-dark-200 text-sm">
            <span>Subtotal</span>
            <span>{formatNaira(order.subtotal)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-primary-600 text-sm">
              <span>Discount</span>
              <span>-{formatNaira(order.discount)}</span>
            </div>
          )}
          <div className="flex justify-between font-heading font-bold text-lg">
            <span className="text-dark-600">Total</span>
            <span className="text-primary-600">{formatNaira(order.total)}</span>
          </div>
        </div>
        <div className="border-t border-gray-100 pt-4 mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-dark-200">Delivery Type</span>
            <span className="text-dark-600 font-medium capitalize">{order.delivery_type}</span>
          </div>
          {order.delivery_address && (
            <div className="flex justify-between">
              <span className="text-dark-200">Address</span>
              <span className="text-dark-600 font-medium text-right max-w-xs">{order.delivery_address}</span>
            </div>
          )}
          {order.preferred_time && (
            <div className="flex justify-between">
              <span className="text-dark-200">Preferred Time</span>
              <span className="text-dark-600 font-medium">{order.preferred_time}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-dark-200">Payment</span>
            <span className="text-dark-600 font-medium capitalize">
              {PAYMENT_LABEL[order.payment_method] ?? order.payment_method}
            </span>
          </div>
        </div>
      </div>

      <div className="card p-6 bg-gradient-to-br from-primary-50 to-secondary-50 mb-8">
        <div className="flex items-start gap-3">
          <ClockIcon className="h-5 w-5 text-primary-500 mt-0.5 shrink-0" />
          <div>
            <p className="font-medium text-dark-600 mb-1">What happens next?</p>
            <p className="text-sm text-dark-200">
              We&apos;ll process your order and send you tracking updates via email and SMS. Expected delivery within 24-48
              hours for home delivery.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 justify-center">
        <Link href="/shop" className="btn-primary">
          Continue Shopping <ArrowRightIcon className="h-4 w-4" />
        </Link>
        <Link href="/" className="btn-outline">
          Back to Home
        </Link>
      </div>
    </div>
  );
}
