import type { MetadataRoute } from "next";
import { getBlogPosts, getProductSlugs } from "@/lib/data";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

const STATIC_PAGES: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/shop", priority: 0.9 },
  { path: "/find-blend", priority: 0.7 },
  { path: "/bundles", priority: 0.8 },
  { path: "/about", priority: 0.6 },
  { path: "/blog", priority: 0.7 },
  { path: "/wholesale", priority: 0.6 },
  { path: "/contact", priority: 0.6 },
  { path: "/shipping", priority: 0.3 },
  { path: "/privacy", priority: 0.2 },
  { path: "/terms", priority: 0.2 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [slugs, posts] = await Promise.all([getProductSlugs(), getBlogPosts()]);
  return [
    ...STATIC_PAGES.map((p) => ({ url: `${SITE_URL}${p.path}`, priority: p.priority })),
    ...slugs.map((slug) => ({ url: `${SITE_URL}/product/${slug}`, priority: 0.8 })),
    ...posts.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: new Date(post.published_at),
      priority: 0.6,
    })),
  ];
}
