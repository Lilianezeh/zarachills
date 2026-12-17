/** Grey placeholder blocks shown while a page is loading (same look as the wishlist's). */
export function Block({ className }: { className: string }) {
  return <div className={`animate-pulse bg-gray-100 dark:bg-dark-500 ${className}`} />;
}

export function PageSkeleton({ children }: { children: React.ReactNode }) {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Loading...</span>
      {children}
    </div>
  );
}
