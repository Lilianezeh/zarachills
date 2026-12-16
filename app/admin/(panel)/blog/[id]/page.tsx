import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogForm, { type BlogFormValues } from "@/components/admin/BlogForm";
import { requireAdminPage } from "@/lib/server/admin-auth";

export const metadata: Metadata = { title: "Edit post" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditPostPage({ params }: PageProps<"/admin/blog/[id]">) {
  const { db } = await requireAdminPage();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const { data: p, error } = await db.from("blog_posts").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`post: ${error.message}`);
  if (!p) notFound();
  const initial: BlogFormValues = {
    id: p.id,
    title: p.title,
    slug: p.slug,
    excerpt: p.excerpt ?? "",
    body: p.body ?? "",
    cover_url: p.cover_url ?? "",
    category: p.category ?? "",
    author: p.author,
    read_minutes: p.read_minutes == null ? "" : String(p.read_minutes),
    featured: p.featured,
    published_at: p.published_at ?? "",
  };
  return <BlogForm initial={initial} />;
}
