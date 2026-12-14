"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { saveSettings } from "@/app/admin/actions/inbox-settings";
import { btnPrimary, card, inputCls } from "@/components/admin/styles";
import { Field, Spinner, useRun } from "@/components/admin/ui";
import { splitList } from "@/lib/admin/text";

export type SettingsValues = {
  home_delivery_fee: string;
  pickup_address: string;
  bank_name: string;
  bank_account_number: string;
  bank_account_name: string;
  whatsapp_number: string;
  phone: string;
  email: string;
  delivery_states: string;
  customers: string;
  blends: string;
  organic: string;
  delivery_hours: string;
};

export default function SettingsForm({ initial }: { initial: SettingsValues }) {
  const router = useRouter();
  const { pending, run } = useRun();
  const [v, setV] = useState(initial);
  const set = (k: keyof SettingsValues, val: string) => setV((p) => ({ ...p, [k]: val }));
  const text = (k: keyof SettingsValues, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <input value={v[k]} onChange={(e) => set(k, e.target.value)} className={inputCls} {...extra} />
  );

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    run(
      () =>
        saveSettings({
          home_delivery_fee: Number(v.home_delivery_fee),
          pickup_address: v.pickup_address,
          bank_name: v.bank_name,
          bank_account_number: v.bank_account_number,
          bank_account_name: v.bank_account_name,
          whatsapp_number: v.whatsapp_number,
          phone: v.phone,
          email: v.email,
          delivery_states: splitList(v.delivery_states),
          stats: { customers: v.customers, blends: v.blends, organic: v.organic, delivery_hours: v.delivery_hours },
        }),
      { success: "Settings saved. The site updates within a minute.", then: () => router.refresh() },
    );
  };

  return (
    <form onSubmit={submit} className="space-y-6 max-w-3xl">
      <section className={`${card} p-5 space-y-4`}>
        <h2 className="font-heading font-semibold text-stone-700 dark:text-dark-100">Delivery</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Home delivery fee (₦) *" hint="Charged on every home-delivery order. Pickup is free.">
            <input required type="number" min={0} step={1} inputMode="numeric" value={v.home_delivery_fee} onChange={(e) => set("home_delivery_fee", e.target.value)} className={inputCls} />
          </Field>
          <Field label="Pickup address">{text("pickup_address", { maxLength: 300 })}</Field>
          <Field label="Delivery states" hint="One per line or separated by commas." className="sm:col-span-2">
            <textarea rows={4} value={v.delivery_states} onChange={(e) => set("delivery_states", e.target.value)} className={inputCls} />
          </Field>
        </div>
      </section>

      <section className={`${card} p-5 space-y-4`}>
        <h2 className="font-heading font-semibold text-stone-700 dark:text-dark-100">Bank transfer details</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Bank name">{text("bank_name", { maxLength: 100 })}</Field>
          <Field label="Account number">{text("bank_account_number", { inputMode: "numeric", maxLength: 10, className: `${inputCls} font-mono` })}</Field>
          <Field label="Account name">{text("bank_account_name", { maxLength: 150 })}</Field>
        </div>
      </section>

      <section className={`${card} p-5 space-y-4`}>
        <h2 className="font-heading font-semibold text-stone-700 dark:text-dark-100">Contact</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="WhatsApp number" hint="Digits with country code, e.g. 2347065927859.">
            {text("whatsapp_number", { inputMode: "numeric", maxLength: 15 })}
          </Field>
          <Field label="Phone">{text("phone", { maxLength: 30 })}</Field>
          <Field label="Email">{text("email", { type: "email", maxLength: 200 })}</Field>
        </div>
      </section>

      <section className={`${card} p-5 space-y-4`}>
        <h2 className="font-heading font-semibold text-stone-700 dark:text-dark-100">Homepage stats</h2>
        <div className="grid sm:grid-cols-4 gap-4">
          <Field label="Customers">{text("customers", { required: true, maxLength: 30 })}</Field>
          <Field label="Blends">{text("blends", { required: true, maxLength: 30 })}</Field>
          <Field label="Organic">{text("organic", { required: true, maxLength: 30 })}</Field>
          <Field label="Delivery hours">{text("delivery_hours", { required: true, maxLength: 30 })}</Field>
        </div>
      </section>

      <button type="submit" disabled={pending} className={btnPrimary}>
        {pending ? <Spinner /> : <Save className="h-4 w-4" />} Save settings
      </button>
    </form>
  );
}
