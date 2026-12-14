"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRightIcon,
  MinusIcon,
  PlusIcon,
  ShoppingBagIcon,
  ShoppingCartIcon,
  TagIcon,
  Trash2Icon,
  XIcon,
} from "@/components/icons";
import { useCart } from "@/lib/cart";
import { formatNaira } from "@/lib/format";

export default function CartView() {
  const { ready, items, removeItem, updateQuantity, subtotal, discount, total, promo, promoError, applyPromo, removePromo, clearCart } =
    useCart();
  const router = useRouter();
  const [code, setCode] = useState("");
  const [checking, setChecking] = useState(false);

  if (!ready) return <div className="pt-20 min-h-screen" />;

  if (items.length === 0) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-24 h-24 rounded-full bg-primary-50 flex items-center justify-center mx-auto mb-6">
            <ShoppingCartIcon className="h-12 w-12 text-primary-300" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-dark-600 dark:text-white mb-3">Your Cart is Empty</h1>
          <p className="text-dark-200 dark:text-white mb-6">
            Looks like you haven&apos;t added any blends yet. Let&apos;s fix that!
          </p>
          <Link href="/shop" className="btn-primary">
            Start Shopping <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  const onApply = async () => {
    setChecking(true);
    await applyPromo(code);
    setChecking(false);
  };

  return (
    <div className="pt-20 min-h-screen container-x py-12 bg-gradient-to-b from-primary-50/20 to-white dark:from-dark-600 dark:to-dark-700">
      <h1 className="font-heading text-3xl md:text-4xl font-bold text-dark-600 dark:text-white mb-8">Shopping Cart</h1>
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item.id} className="card p-4 flex gap-4">
              <div
                onClick={() => router.push(`/product/${item.slug}`)}
                className="w-24 h-24 rounded-2xl overflow-hidden bg-primary-50 cursor-pointer shrink-0"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- plain img, same as the old site */}
                <img src={item.image_url || undefined} alt={item.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 flex flex-col">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-heading font-semibold text-dark-600 dark:text-white">{item.name}</h3>
                    <p className="text-sm text-dark-200 dark:text-white capitalize">{item.type}</p>
                  </div>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="p-2 rounded-full hover:bg-red-50 text-dark-200 dark:text-white hover:text-red-500 transition-colors"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2Icon className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex items-center justify-between mt-auto">
                  <div className="flex items-center border border-gray-200 rounded-full">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="p-2 hover:text-primary-600"
                      aria-label="Decrease quantity"
                    >
                      <MinusIcon className="h-3 w-3" />
                    </button>
                    <span className="px-3 text-sm font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="p-2 hover:text-primary-600"
                      aria-label="Increase quantity"
                    >
                      <PlusIcon className="h-3 w-3" />
                    </button>
                  </div>
                  <span className="font-heading font-bold text-primary-600">{formatNaira(item.price * item.quantity)}</span>
                </div>
              </div>
            </div>
          ))}
          <div className="flex justify-between items-center pt-4">
            <button
              onClick={clearCart}
              className="text-sm text-dark-200 dark:text-white hover:text-red-500 transition-colors flex items-center gap-2"
            >
              <Trash2Icon className="h-4 w-4" /> Clear Cart
            </button>
            <Link href="/shop" className="text-sm text-primary-600 font-medium hover:underline">
              Continue Shopping
            </Link>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <h2 className="font-heading text-xl font-bold text-dark-600 dark:text-white mb-6">Order Summary</h2>
            {promo ? (
              <div className="flex items-center justify-between p-3 rounded-xl bg-primary-50 mb-4">
                <div className="flex items-center gap-2">
                  <TagIcon className="h-4 w-4 text-primary-600" />
                  <span className="text-sm font-medium text-primary-700">{promo.code}</span>
                </div>
                <button onClick={removePromo} className="p-1 hover:bg-primary-100 rounded-full" aria-label="Remove promo code">
                  <XIcon className="h-4 w-4 text-primary-600" />
                </button>
              </div>
            ) : (
              <div className="mb-4">
                <div className="flex gap-2">
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && onApply()}
                    placeholder="Promo code"
                    className="input-field text-sm"
                  />
                  <button
                    onClick={onApply}
                    disabled={checking}
                    className="btn-outline !py-2 !px-4 text-sm whitespace-nowrap"
                  >
                    Apply
                  </button>
                </div>
                {promoError && <p className="text-red-500 text-xs mt-2">{promoError}</p>}
              </div>
            )}
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-dark-200 dark:text-white">
                <span>Subtotal</span>
                <span className="font-medium text-dark-600 dark:text-white">{formatNaira(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-primary-600">
                  <span>Discount</span>
                  <span className="font-medium">-{formatNaira(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-dark-200 dark:text-white">
                <span>Delivery</span>
                <span className="font-medium text-dark-600 dark:text-white">Calculated at checkout</span>
              </div>
              <div className="border-t border-gray-100 pt-3 flex justify-between items-baseline">
                <span className="font-heading font-bold text-lg text-dark-600 dark:text-white">Total</span>
                <span className="font-heading font-bold text-2xl text-primary-600">{formatNaira(total)}</span>
              </div>
            </div>
            <Link href="/checkout" className="btn-primary w-full">
              Proceed to Checkout <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <div className="flex items-center justify-center gap-2 mt-4 text-xs text-dark-200 dark:text-white">
              <ShoppingBagIcon className="h-3 w-3" /> Secure checkout · Card, Bank Transfer &amp; Cash on Delivery
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
