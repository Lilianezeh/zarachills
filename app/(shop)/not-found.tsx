import type { Metadata } from "next";
import NotFoundView from "@/components/states/NotFoundView";

export const metadata: Metadata = { title: { absolute: "Page Not Found | Zarachills" } };

/** notFound() inside the shop keeps the shop's header and footer. */
export default function NotFound() {
  return <NotFoundView />;
}
