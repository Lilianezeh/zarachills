import Link from "next/link";

/** Mobile-only floating "Order Now" button the old site shows on every page. */
export default function OrderNowButton() {
  return (
    <Link
      href="/shop"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 md:hidden btn-primary shadow-lg shadow-primary-500/40 px-8"
    >
      Order Now
    </Link>
  );
}
