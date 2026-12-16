"use client";

import { useRef, useState } from "react";
import { ImagePlus, Trash2, UploadCloud } from "lucide-react";
import { createImageUpload } from "@/app/admin/actions/upload";
import { inputCls } from "@/components/admin/styles";
import { Spinner } from "@/components/admin/ui";
import { IMAGE_TYPES, imageProblem } from "@/lib/admin/text";
import { createClient } from "@/lib/supabase/client";

/**
 * Drag-and-drop / click-to-pick image upload to the public `product-images` bucket
 * (PNG, JPG or WebP, 5 MB), or paste an image URL. The admin check and the type/size check run on
 * the server before a one-time upload URL is handed out; the file itself goes straight to Storage.
 */
export default function ImageUpload({
  value,
  onChange,
  kind,
  label = "Image",
}: {
  value: string;
  onChange: (url: string) => void;
  kind: "products" | "bundles" | "blog";
  label?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    const problem = imageProblem(file);
    if (problem) return setError(problem);
    setBusy(true);
    try {
      const res = await createImageUpload({ kind, type: file.type, size: file.size });
      if (!res.ok || !res.data) throw new Error(res.ok ? "Upload failed." : res.message);
      const { error: upErr } = await createClient()
        .storage.from("product-images")
        .uploadToSignedUrl(res.data.path, res.data.token, file, { contentType: file.type });
      if (upErr) throw new Error(upErr.message);
      onChange(res.data.publicUrl);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <div>
      <span className="block text-xs font-medium text-stone-500 dark:text-dark-100 mb-1">{label}</span>
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="w-full sm:w-32 aspect-square sm:h-32 rounded-xl overflow-hidden bg-gradient-to-br from-primary-50 to-secondary-50 border border-stone-200 dark:border-dark-500 flex items-center justify-center shrink-0">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element -- admin preview of any URL
            <img src={value} alt="" className="w-full h-full object-cover" />
          ) : (
            <ImagePlus className="h-8 w-8 text-stone-300" />
          )}
        </div>
        <div className="flex-1 min-w-0 space-y-2">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              void upload(e.dataTransfer.files[0]);
            }}
            onClick={() => input.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
            className={`rounded-xl border-2 border-dashed px-4 py-5 text-center cursor-pointer transition-colors ${
              dragging ? "border-primary-400 bg-primary-50" : "border-stone-200 dark:border-dark-500 hover:border-primary-300"
            }`}
          >
            {busy ? (
              <p className="text-sm text-stone-500 flex items-center justify-center gap-2">
                <Spinner /> Uploading…
              </p>
            ) : (
              <>
                <UploadCloud className="h-6 w-6 mx-auto text-stone-400 mb-1" />
                <p className="text-sm text-stone-600 dark:text-dark-100">Drag and drop, or click to choose</p>
                <p className="text-xs text-stone-400">PNG, JPG or WebP, up to 5 MB</p>
              </>
            )}
            <input
              ref={input}
              type="file"
              accept={Object.keys(IMAGE_TYPES).join(",")}
              className="sr-only"
              aria-label={`${label} file`}
              onChange={(e) => void upload(e.target.files?.[0])}
            />
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="…or paste an image URL"
              aria-label={`${label} URL`}
              className={inputCls}
            />
            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="px-3 rounded-xl border border-stone-200 text-stone-400 hover:text-red-500 hover:border-red-300"
                aria-label="Remove image"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
          {error && (
            <p role="alert" className="text-xs text-red-600">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
