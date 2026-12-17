import SiteImage from "@/components/SiteImage";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "@/components/content/Markdown";
import { ArrowLeftIcon, ArrowRightIcon, CalendarIcon, ClockIcon } from "@/components/icons";
import { getBlogPostBySlug, getBlogPosts } from "@/lib/data";
import { readTime } from "@/lib/format";

export const revalidate = 300;

export async function generateStaticParams() {
  return (await getBlogPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) return { title: { absolute: "Article not found | Zarachills" }, robots: { index: false } };
  const title = `${post.title} | Zarachills`;
  const description = post.excerpt ?? "Read this article on the Zarachills blog.";
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      publishedTime: post.published_at,
      authors: [post.author],
      images: [post.cover_url || "/images/og-image.png"],
    },
    twitter: { card: "summary_large_image", title, description, images: [post.cover_url || "/images/og-image.png"] },
  };
}

export default async function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);

  if (!post) notFound(); // renders blog/[slug]/not-found.tsx with a real 404 status

  return (
    <div className="pt-20 min-h-screen">
      <article className="container-x py-12 max-w-3xl">
        <Link
          href="/blog"
          className="flex items-center gap-2 text-dark-200 hover:text-primary-600 mb-8 transition-colors"
        >
          <ArrowLeftIcon className="h-4 w-4" /> Back to Blog
        </Link>
        <span className="badge bg-primary-50 text-primary-600 mb-4">{post.category}</span>
        <h1 className="font-heading text-3xl md:text-5xl font-bold text-dark-600 mb-4 text-balance">{post.title}</h1>
        <div className="flex items-center gap-4 text-sm text-dark-200 mb-8">
          <span>{post.author}</span>
          <span className="flex items-center gap-1">
            <CalendarIcon className="h-3 w-3" />
            {new Date(post.published_at).toLocaleDateString("en-NG", { month: "long", day: "numeric", year: "numeric" })}
          </span>
          <span className="flex items-center gap-1">
            <ClockIcon className="h-3 w-3" /> {readTime(post.read_minutes)}
          </span>
        </div>
        <div className="relative aspect-video rounded-3xl overflow-hidden mb-8">
          <SiteImage src={post.cover_url} alt={post.title} fill sizes="(min-width: 768px) 720px, 100vw" loading="eager" fetchPriority="high" className="object-cover" />
        </div>
        <div className="prose prose-lg max-w-none">
          {post.excerpt && (
            <p className="text-xl text-dark-600 leading-relaxed mb-6 font-medium">{post.excerpt}</p>
          )}
          {post.body && <Markdown>{post.body}</Markdown>}
          <p className="text-dark-600 leading-relaxed mb-4">
            At Zarachills, we believe that what you put into your body matters. Every blend we create is designed with
            intention — to support your fitness goals, enhance your recovery, and fuel your lifestyle naturally.
          </p>
          <p className="text-dark-600 leading-relaxed mb-4">
            Our commitment to quality means we source only the finest organic ingredients, test every batch for purity,
            and deliver freshness you can taste in every sip.
          </p>
          <p className="text-dark-600 leading-relaxed">
            Ready to experience the difference? Explore our range of functional blends and find the one that matches
            your goals.
          </p>
        </div>
        <div className="mt-12 p-8 card bg-gradient-to-br from-primary-50 to-secondary-50 text-center">
          <h3 className="font-heading text-xl font-bold text-dark-600 mb-3">Experience the Zarachills Difference</h3>
          <p className="text-dark-200 mb-6">Find your perfect blend today.</p>
          <Link href="/shop" className="btn-primary">
            Shop Now <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </article>
    </div>
  );
}
