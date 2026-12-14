import type { Metadata } from "next";
import Quiz from "@/components/shop/Quiz";
import { getBlends } from "@/lib/data";

export const revalidate = 300;

const description =
  "Answer 3 quick questions and get a personalised recommendation from the Zarachills organic fruit blends range.";

export const metadata: Metadata = {
  title: { absolute: "Find Your Blend | Zarachills" },
  description,
  alternates: { canonical: "/find-blend" },
  openGraph: { title: "Find Your Blend | Zarachills", description, images: ["/images/og-image.png"] },
};

export default async function FindBlendPage() {
  const blends = await getBlends();
  return <Quiz blends={blends} />;
}
