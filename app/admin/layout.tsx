import type { Metadata } from "next";

// Everything under /admin is private: no indexing, no link following (robots.ts also disallows it).
export const metadata: Metadata = {
  title: { default: "Admin Dashboard", template: "%s | Admin | Zarachills" },
  description: "Manage products, orders and content.",
  robots: { index: false, follow: false, nocache: true },
};

// Reads the session on every request.
export const dynamic = "force-dynamic";

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return children;
}
