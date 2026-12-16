import type { Metadata } from "next";
import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { getAdminState } from "@/lib/server/admin-auth";

export const metadata: Metadata = { title: "Sign in" };

export default async function AdminLoginPage() {
  // An admin who is already signed in goes straight to the dashboard; non-admins see the no-access page.
  const state = await getAdminState();
  if (state.status === "admin") redirect("/admin");
  if (state.status === "user") redirect("/admin/no-access");
  return <LoginForm />;
}
