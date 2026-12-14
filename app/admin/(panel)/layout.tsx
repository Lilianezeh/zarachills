import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import { getAdminState } from "@/lib/server/admin-auth";

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  // First check. Layouts are not re-run on client-side navigation, so every page also calls
  // requireAdminPage() and every server action checks is_admin again.
  const state = await getAdminState();
  if (state.status === "anon") redirect("/admin/login");
  if (state.status === "user") redirect("/admin/no-access");
  return <AdminShell email={state.user.email ?? "admin"}>{children}</AdminShell>;
}
