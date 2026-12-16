"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { savePost } from "@/app/admin/actions/content";
import ImageUpload from "@/components/admin/ImageUpload";
import { btnGhost, btnPrimary, card, inputCls } from "@/components/admin/styles";
import { Field, Spinner, Switch, useRun } from "@/components/admin/ui";
import Markdown from "@/components/content/Markdown";
import { slugify } from "@/lib/admin/text";

export type BlogFormValues = {
  id: string | null;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  cover_url: string;
  category: string;
  author: string;
  read_minutes: string;
  featured: boolean;
  /** ISO string or "" for a draft. */
  published_at: string;
};

export const EMPTY_POST: BlogFormValues = {
  id: null,
  title: "",
  slug: "",
  excerpt: "",
  body: "",
  cover_url: "",
  category: "",
  author: "Zarachills Team",
  read_minutes: "",
  featured: false,
  published_at: "",
};

/** ISO instant -> value for <input type="datetime-local"> in the browser's timezone. */
const toLocalInput = (iso: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

export default function BlogForm({ initial }: { initial: BlogFormValues }) {
  const router = useRouter();
  const { pending, run } = useRun();
  const [v, setV] = useState(initial);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [slugTouched, setSlugTouched] = useState(!!initial.id);
  const set = <K extends keyof BlogFormValues>(k: K, val: BlogFormValues[K]) => setV((p) => ({ ...p, [k]: val }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    run(
      () =>
        savePost({
          id: v.id,
          title: v.title,
          slug: v.slug,
          excerpt: v.excerpt,
          body: v.body,
          cover_url: v.cover_url,
          category: (v.category || null) as "Fitness" | "Wellness" | "Nutrition" | null,
          author: v.author,
          read_minutes: v.read_minutes.trim() === "" ? null : Number(v.read_minutes),
          featured: v.featured,
          published_at: v.published_at || null,
        }),
      {
        success: "Post saved",
        then: () => {
          router.push("/admin/blog");
          router.refresh();
        },
      },
    );
  };

  const isDraft = !v.published_at;
  const scheduled = !isDraft && new Date(v.published_at) > new Date();

  return (
    <form onSubmit={submit} className="space-y-6 max-w-4xl">
      <section className={`${card} p-5 space-y-4`}>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Title *" className="sm:col-span-2">
            <input
              required
              value={v.title}
              maxLength={200}
              onChange={(e) => {
                set("title", e.target.value);
                if (!slugTouched) set("slug", slugify(e.target.value));
              }}
              className={inputCls}
            />
          </Field>
          <Field label="Slug *">
            <input
              required
              value={v.slug}
              onChange={(e) => {
                setSlugTouched(true);
                set("slug", e.target.value);
              }}
              className={inputCls}
            />
          </Field>
          <Field label="Category">
            <select value={v.category} onChange={(e) => set("category", e.target.value)} className={inputCls}>
              <option value="">— None —</option>
              <option>Fitness</option>
              <option>Wellness</option>
              <option>Nutrition</option>
            </select>
          </Field>
          <Field label="Author *">
            <input required value={v.author} maxLength={120} onChange={(e) => set("author", e.target.value)} className={inputCls} />
          </Field>
          <Field label="Read time (minutes)">
            <input type="number" min={1} max={240} value={v.read_minutes} onChange={(e) => set("read_minutes", e.target.value)} className={inputCls} />
          </Field>
          <Field label="Excerpt" className="sm:col-span-2">
            <textarea rows={2} maxLength={500} value={v.excerpt} onChange={(e) => set("excerpt", e.target.value)} className={inputCls} />
          </Field>
        </div>
        <ImageUpload kind="blog" label="Cover image" value={v.cover_url} onChange={(u) => set("cover_url", u)} />
      </section>

      <section className={`${card} p-5`}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-heading font-semibold text-stone-700 dark:text-dark-100">Body (Markdown)</h2>
          <div className="inline-flex rounded-xl border border-stone-200 overflow-hidden text-sm" role="tablist">
            {(["write", "preview"] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`px-4 py-1.5 capitalize ${tab === t ? "bg-primary-500 text-white" : "bg-white dark:bg-dark-600 text-stone-500 hover:bg-stone-50"}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        {tab === "write" ? (
          <textarea
            rows={18}
            value={v.body}
            onChange={(e) => set("body", e.target.value)}
            maxLength={100000}
            aria-label="Post body in Markdown"
            placeholder={"## A heading\n\nWrite in **Markdown**. Use - for bullet lists."}
            className={`${inputCls} font-mono leading-relaxed`}
          />
        ) : (
          <div className="rounded-xl border border-stone-200 bg-white p-6 min-h-[18rem]">
            {v.body.trim() ? <Markdown>{v.body}</Markdown> : <p className="text-stone-400 text-sm">Nothing to preview yet.</p>}
          </div>
        )}
      </section>

      <section className={`${card} p-5 space-y-4`}>
        <h2 className="font-heading font-semibold text-stone-700 dark:text-dark-100">Publishing</h2>
        <div className="flex flex-wrap items-end gap-4">
          <Field label="Published date" hint={isDraft ? "Empty = draft, not visible on the site." : scheduled ? "In the future: shows on the site from that moment." : "Live on the site."}>
            <input
              type="datetime-local"
              value={toLocalInput(v.published_at)}
              onChange={(e) => set("published_at", e.target.value ? new Date(e.target.value).toISOString() : "")}
              className={inputCls}
            />
          </Field>
          <button type="button" className={btnGhost} onClick={() => set("published_at", new Date().toISOString())}>
            Publish now
          </button>
          <button type="button" className={btnGhost} onClick={() => set("published_at", "")}>
            Make draft
          </button>
        </div>
        <label className="flex items-center gap-3 text-sm text-stone-600 dark:text-dark-100">
          <Switch checked={v.featured} onChange={(x) => set("featured", x)} label="Featured post" />
          Featured post
        </label>
      </section>

      <div className="flex gap-3">
        <button type="submit" disabled={pending} className={btnPrimary}>
          {pending ? <Spinner /> : <Save className="h-4 w-4" />} Save post
        </button>
        <Link href="/admin/blog" className={btnGhost}>
          Cancel
        </Link>
      </div>
    </form>
  );
}
