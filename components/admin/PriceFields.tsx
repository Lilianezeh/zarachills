"use client";

import { useEffect, useId, useRef, useState } from "react";
import { inputCls } from "@/components/admin/styles";
import { Field } from "@/components/admin/ui";
import { type PriceFields as Prices, editPrices, priceFieldErrors } from "@/lib/admin/price-fields";
import { MAX_DISCOUNT_PERCENT } from "@/lib/discount";

const FIELDS = [
  { name: "original", label: "Original price (₦) *", step: 1, max: undefined, hint: "Shown struck through when discounted." },
  { name: "percent", label: "Discount %", step: "any", max: MAX_DISCOUNT_PERCENT, hint: `Optional, 0–${MAX_DISCOUNT_PERCENT}.` },
  { name: "price", label: "Selling price (₦) *", step: 1, max: undefined, hint: "What customers pay." },
] as const;

/** Original price, discount % and selling price; typing one keeps the others in step. */
export default function PriceFields({
  value,
  onChange,
  className = "",
}: {
  value: Prices;
  onChange: (next: Prices) => void;
  className?: string;
}) {
  const id = useId();
  const inputs = useRef<Partial<Record<Prices["anchor"] | "original", HTMLInputElement>>>({});
  const errors = priceFieldErrors(value);
  // Errors wait until the admin leaves a field or tries to save; a saved item shows them at once.
  const [settled, setSettled] = useState(value.original !== "");

  // Blocks the form's submit and puts the same message in the browser's own bubble.
  useEffect(() => {
    for (const { name } of FIELDS) inputs.current[name]?.setCustomValidity(errors[name] ?? "");
  });

  return (
    <div className={`grid sm:grid-cols-3 gap-4 items-start ${className}`}>
      {FIELDS.map((f) => {
        const error = settled ? errors[f.name] : undefined;
        const errorId = `${id}-${f.name}`;
        return (
          <div key={f.name}>
            <Field label={f.label} hint={f.hint}>
              <input
                ref={(el) => {
                  if (el) inputs.current[f.name] = el;
                }}
                type="number"
                min={0}
                max={f.max}
                step={f.step}
                inputMode={f.name === "percent" ? "decimal" : "numeric"}
                value={value[f.name]}
                onChange={(e) => {
                  setSettled(false);
                  onChange(editPrices(value, f.name, e.target.value));
                }}
                onBlur={() => setSettled(true)}
                onInvalid={() => setSettled(true)}
                aria-invalid={!!error}
                aria-describedby={error ? errorId : undefined}
                className={`${inputCls} ${error ? "!border-red-500" : ""}`}
              />
            </Field>
            <p id={errorId} aria-live="polite" className="text-xs text-red-600 dark:text-red-400 mt-1 empty:mt-0">
              {error}
            </p>
          </div>
        );
      })}
    </div>
  );
}
