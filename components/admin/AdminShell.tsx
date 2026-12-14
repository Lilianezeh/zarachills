"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ExternalLink,
  FileText,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Boxes,
  Settings,
  ShoppingCart,
  Star,
  Tag,
  X,
} from "lucide-react";
import { adminLogout } from "@/app/admin/actions/auth";
import { ToastProvider } from "@/components/admin/ui";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/bundles", label: "Bundles", icon: Boxes },
  { href: "/admin/blog", label: "Blog", icon: FileText },
  { href: "/admin/promos", label: "Promo codes", icon: Tag },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/inbox", label: "Inbox", icon: Inbox },
  { href: "/admin/settings", label: "Settings", icon: Settings },
] as const;

const isActive = (pathname: string, href: string) =>
  href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);

/** Admin layout from the old site: dark sidebar (a drawer on mobile) + sticky header. No shop header or footer. */
export default function AdminShell({ email, children }: { email: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const current = NAV.find((n) => isActive(pathname, n.href)) ?? NAV[0];
  const Icon = current.icon;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close the mobile drawer after navigating
    setOpen(false);
  }, [pathname]);

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-dark-700 flex">
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-60 bg-stone-900 text-white flex flex-col transform transition-transform duration-200 ease-in-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="px-5 py-6 border-b border-white/10 flex items-center justify-between">
          <div>
            <p className="font-heading font-bold text-white text-base leading-tight">ZaraChills</p>
            <p className="text-xs text-stone-400 mt-0.5">Admin Dashboard</p>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="lg:hidden w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Admin">
          {NAV.map(({ href, label, icon: NavIcon }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(pathname, href) ? "page" : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive(pathname, href)
                  ? "bg-primary-500 text-white shadow-sm"
                  : "text-stone-400 hover:bg-white/10 hover:text-white"
              }`}
            >
              <NavIcon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-white/10 space-y-1">
          <p className="px-3 pb-2 text-xs text-stone-500 truncate" title={email}>
            {email}
          </p>
          <Link
            href="/"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-stone-400 hover:bg-white/10 hover:text-white transition-all"
          >
            <ExternalLink className="h-4 w-4 shrink-0" />
            View site
          </Link>
          <form action={adminLogout}>
            <button
              type="submit"
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-stone-400 hover:bg-red-500/20 hover:text-red-400 transition-all"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              Sign Out
            </button>
          </form>
        </div>
      </aside>

      {open && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-white dark:bg-dark-600 border-b border-stone-100 dark:border-dark-500 px-4 sm:px-6 py-4 flex items-center gap-4 shadow-sm">
          <button
            onClick={() => setOpen(true)}
            className="lg:hidden w-9 h-9 rounded-xl border border-stone-200 flex items-center justify-center text-stone-500 hover:bg-stone-50 transition-colors"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center">
              <Icon className="h-4 w-4 text-primary-600" />
            </div>
            <h1 className="font-heading font-bold text-stone-800 dark:text-dark-100 text-lg">{current.label}</h1>
          </div>
        </header>
        <main className="flex-1 px-4 sm:px-6 py-6 min-w-0">
          <ToastProvider>{children}</ToastProvider>
        </main>
      </div>
    </div>
  );
}
