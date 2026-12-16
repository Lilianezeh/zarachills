import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { adminLogout } from "@/app/admin/actions/auth";
import { getAdminState } from "@/lib/server/admin-auth";

export const metadata: Metadata = { title: "No access" };

export default async function NoAccessPage() {
  const state = await getAdminState();
  if (state.status === "anon") redirect("/admin/login");
  if (state.status === "admin") redirect("/admin");

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-stone-900 via-stone-800 to-stone-900 px-4">
      <div className="relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-10 w-full max-w-sm shadow-2xl text-center">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-400 to-accent-500 flex items-center justify-center shadow-lg mx-auto mb-4">
          <ShieldAlert className="h-8 w-8 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-white font-heading tracking-tight">You don&apos;t have admin access</h1>
        <p className="text-stone-400 text-sm mt-2 mb-8">
          Signed in as {state.user.email}. Ask the owner to give this account admin access.
        </p>
        <Link
          href="/"
          className="block w-full bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 text-white rounded-xl py-3 text-sm font-semibold transition-all"
        >
          Back to the shop
        </Link>
        <form action={adminLogout}>
          <button type="submit" className="mt-4 text-sm text-stone-400 hover:text-white transition-colors">
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
