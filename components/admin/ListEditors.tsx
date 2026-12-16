"use client";

import { Plus, X } from "lucide-react";
import { inputCls } from "@/components/admin/styles";

/** Editable list of short strings (ingredients, benefits). */
export function StringListEditor({
  label,
  items,
  onChange,
  placeholder,
}: {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
}) {
  return (
    <fieldset>
      <legend className="block text-xs font-medium text-stone-500 dark:text-dark-100 mb-1">{label}</legend>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className="flex gap-2">
            <input
              value={item}
              onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))}
              placeholder={placeholder}
              aria-label={`${label} ${i + 1}`}
              className={inputCls}
            />
            <button
              type="button"
              onClick={() => onChange(items.filter((_, j) => j !== i))}
              className="px-2.5 rounded-xl border border-stone-200 text-stone-400 hover:text-red-500 hover:border-red-300"
              aria-label={`Remove ${label} ${i + 1}`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
        <button type="button" onClick={() => onChange([...items, ""])} className="text-sm text-primary-600 hover:text-primary-700 inline-flex items-center gap-1">
          <Plus className="h-4 w-4" /> Add
        </button>
      </div>
    </fieldset>
  );
}

export type NutritionRow = { label: string; value: string };

/** Nutrition facts: label + value rows (Calories 65, Carbs 15g ...). */
export function NutritionEditor({ rows, onChange }: { rows: NutritionRow[]; onChange: (rows: NutritionRow[]) => void }) {
  return (
    <fieldset>
      <legend className="block text-xs font-medium text-stone-500 dark:text-dark-100 mb-1">Nutrition facts</legend>
      <div className="space-y-2">
        {rows.map((row, i) => (
          <div key={i} className="flex gap-2">
            <input
              value={row.label}
              onChange={(e) => onChange(rows.map((r, j) => (j === i ? { ...r, label: e.target.value } : r)))}
              placeholder="Label (e.g. Calories)"
              aria-label={`Nutrition label ${i + 1}`}
              className={inputCls}
            />
            <input
              value={row.value}
              onChange={(e) => onChange(rows.map((r, j) => (j === i ? { ...r, value: e.target.value } : r)))}
              placeholder="Value (e.g. 65)"
              aria-label={`Nutrition value ${i + 1}`}
              className={inputCls}
            />
            <button
              type="button"
              onClick={() => onChange(rows.filter((_, j) => j !== i))}
              className="px-2.5 rounded-xl border border-stone-200 text-stone-400 hover:text-red-500 hover:border-red-300"
              aria-label={`Remove nutrition row ${i + 1}`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
        <button type="button" onClick={() => onChange([...rows, { label: "", value: "" }])} className="text-sm text-primary-600 hover:text-primary-700 inline-flex items-center gap-1">
          <Plus className="h-4 w-4" /> Add row
        </button>
      </div>
    </fieldset>
  );
}
