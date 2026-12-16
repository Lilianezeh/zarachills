import type { Metadata } from "next";
import BlogTable from "@/components/admin/BlogTable";
import { requireAdminPage } from "@/lib/server/admin-auth";

export const metadata: Metadata = { title: "Blog" };

export default async function AdminBlogPage() {
  const { db } = await requireAdminPage();
  const { data, error } = await db
    .from("blog_posts")
    .select("id, title, slug, category, featured, published_at, created_at")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`blog_posts: ${error.message}`);
  return <BlogTable posts={data ?? []} />;
}
