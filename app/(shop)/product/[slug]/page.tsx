import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetail from "@/components/product/ProductDetail";
import { getProductBySlug, getProductReviews, getProductSlugs, getRelatedProducts } from "@/lib/data";

export const revalidate = 300;

export async function generateStaticParams() {
  return (await getProductSlugs()).map((slug) => ({ slug }));
}

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: { absolute: "Product not found | Zarachills" } };

  const title = `${product.name} | Zarachills`;
  const description =
    product.description ?? product.tagline ?? "Discover this premium organic fruit blend from Zarachills.";
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      title,
      description,
      type: "website",
      url: `/product/${product.slug}`,
      images: [product.image_url ?? "/images/og-image.png"],
    },
    twitter: { card: "summary_large_image", title, description, images: [product.image_url ?? "/images/og-image.png"] },
  };
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const [related, reviews] = await Promise.all([getRelatedProducts(product.id), getProductReviews(product.id)]);

  // Product structured data (SEO only, nothing visible). aggregateRating only when real reviews exist.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description ?? product.tagline ?? undefined,
    image: product.image_url ?? undefined,
    sku: product.slug,
    brand: { "@type": "Brand", name: "Zarachills Organic Blends" },
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/product/${product.slug}`,
      priceCurrency: "NGN",
      price: product.price,
      availability: "https://schema.org/InStock",
    },
    ...(product.rating && {
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: product.rating.average,
        reviewCount: product.rating.count,
      },
    }),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <ProductDetail product={product} related={related} reviews={reviews} />
    </>
  );
}
