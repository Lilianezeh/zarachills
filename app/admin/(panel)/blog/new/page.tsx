import type { Metadata } from "next";
import BlogForm, { EMPTY_POST } from "@/components/admin/BlogForm";
import { requireAdminPage } from "@/lib/server/admin-auth";

export const metadata: Metadata = { title: "New post" };

export default async function NewPostPage() {
  await requireAdminPage();
  return <BlogForm initial={EMPTY_POST} />;
}
