import Link from "next/link";

export default function BlogPostNotFound() {
  return (
    <div className="pt-20 min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-heading font-bold text-dark-600 mb-4">Article not found</h1>
        <Link href="/blog" className="btn-primary">
          Back to Blog
        </Link>
      </div>
    </div>
  );
}
