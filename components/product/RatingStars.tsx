import { StarIcon } from "@/components/icons";
import type { RatingSummary } from "@/lib/ratings";

/** Stars filled to the rounded average. Renders nothing without approved reviews. */
export default function RatingStars({
  rating,
  starClass,
  children,
}: {
  rating: RatingSummary | null | undefined;
  starClass: string;
  children: React.ReactNode;
}) {
  if (!rating) return null;
  return (
    <>
      {[1, 2, 3, 4, 5].map((n) => (
        <StarIcon
          key={n}
          className={`${starClass} text-secondary-500 ${n <= Math.round(rating.average) ? "fill-secondary-500" : ""}`}
        />
      ))}
      {children}
    </>
  );
}
