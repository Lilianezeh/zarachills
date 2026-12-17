import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="pt-20 min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-heading font-bold text-dark-600 dark:text-white mb-4">Product not found</h1>
        <Link href="/shop" className="btn-primary">
          Back to Shop
        </Link>
      </div>
    </div>
  );
}
