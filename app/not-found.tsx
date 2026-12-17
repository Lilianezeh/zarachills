import type { Metadata } from "next";
import ShopShell from "@/components/layout/ShopShell";
import NotFoundView from "@/components/states/NotFoundView";

export const metadata: Metadata = { title: { absolute: "Page Not Found | Zarachills" } };

/** Unknown URLs never reach the (shop) group, so the header and footer are added here. */
export default function NotFound() {
  return (
    <ShopShell>
      <NotFoundView />
    </ShopShell>
  );
}
