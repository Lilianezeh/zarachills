"use client";

import { useState } from "react";
import { CheckCheckIcon, CopyIcon, ImageIcon, PhoneIcon, UploadIcon } from "@/components/icons";

type Props = {
  bankName: string | null;
  accountNumber: string | null;
  accountName: string | null;
  proofFile: File | null;
  onProofChange: (file: File | null) => void;
};

/** Bank details (from settings) with a copy button, and the transfer-proof picker. */
export default function BankTransferPanel({ bankName, accountNumber, accountName, proofFile, onProofChange }: Props) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    if (!accountNumber) return;
    navigator.clipboard.writeText(accountNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mt-4 bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-3">
      <p className="text-sm font-medium text-amber-800">Transfer to the account below, then place your order.</p>
      <div className="bg-white rounded-xl border border-amber-100 p-3 flex items-center justify-between gap-3">
        <div>
          {bankName && (
            <p className="text-xs text-stone-400 mb-0.5">
              Bank · <span className="font-medium text-stone-600">{bankName}</span>
            </p>
          )}
          {accountNumber && (
            <p className="font-mono font-bold text-stone-700 text-lg tracking-wider">{accountNumber}</p>
          )}
          {accountName && (
            <p className="text-xs text-stone-500 mt-1">
              Account Name: <span className="font-medium text-stone-700">{accountName}</span>
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={copy}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            copied ? "bg-emerald-100 text-emerald-700" : "bg-stone-100 hover:bg-stone-200 text-stone-600"
          }`}
        >
          {copied ? (
            <>
              <CheckCheckIcon className="h-3.5 w-3.5" /> Copied
            </>
          ) : (
            <>
              <CopyIcon className="h-3.5 w-3.5" /> Copy
            </>
          )}
        </button>
      </div>
      <div className="flex items-center gap-1.5 text-xs text-amber-700">
        <PhoneIcon className="h-3.5 w-3.5" />
        Add your order number as the transfer reference
      </div>
      <label className="block rounded-xl border border-dashed border-amber-300 bg-white/70 p-4 cursor-pointer hover:bg-white transition-colors">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
            {proofFile ? (
              <ImageIcon className="h-5 w-5 text-amber-700" />
            ) : (
              <UploadIcon className="h-5 w-5 text-amber-700" />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-amber-900">{proofFile ? proofFile.name : "Upload transfer proof"}</p>
            <p className="text-xs text-amber-700 mt-0.5">JPEG, PNG, or WebP · max 10 MB</p>
          </div>
        </div>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(e) => onProofChange(e.target.files?.[0] || null)}
        />
      </label>
      <p className="text-xs text-amber-700">
        After your order is saved, WhatsApp will open with the order details and proof link ready to send.
      </p>
    </div>
  );
}
