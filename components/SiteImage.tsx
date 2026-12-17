import Image, { type ImageProps } from "next/image";
import { canOptimizeImage } from "@/lib/image-src";

/** next/image that copes with database URLs: none renders nothing, unknown hosts are not resized. */
export default function SiteImage({ src, alt, ...props }: Omit<ImageProps, "src"> & { src: string | null | undefined }) {
  if (!src) return null;
  return <Image {...props} src={src} alt={alt} unoptimized={!canOptimizeImage(src, process.env.NEXT_PUBLIC_SUPABASE_URL)} />;
}
