import type { Metadata } from "next";
import BlogList from "@/components/content/BlogList";
import { getBlogPosts } from "@/lib/data";

export const revalidate = 300;

const description = "Tips on fitness, nutrition, wellness, and healthy living from the Zarachills team.";

export const metadata: Metadata = {
  title: { absolute: "Wellness Blog | Zarachills" },
  description,
  alternates: { canonical: "/blog" },
  openGraph: { title: "Wellness Blog | Zarachills", description, images: ["/images/og-image.png"] },
};

export default async function BlogPage() {
  const posts = await getBlogPosts();
  return (
    <div className="pt-20 min-h-screen">
      <section className="bg-gradient-to-br from-primary-500 to-primary-700 py-16">
        <div className="container-x text-center">
          <span className="badge bg-white/20 text-white mb-4">Zarachills Blog</span>
          <h1 className="font-heading text-4xl md:text-6xl font-bold text-white mb-4">Health, Fitness &amp; Wellness</h1>
          <p className="text-white/80 text-lg max-w-2xl mx-auto">
            Expert insights on nutrition, training, recovery, and living your healthiest life with natural fruit blends.
          </p>
        </div>
      </section>
      <BlogList posts={posts} />
    </div>
  );
}
