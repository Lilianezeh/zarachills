import "server-only";
import { revalidatePath } from "next/cache";

/** Products, bundles and settings show up on almost every public page (footer, home, shop...). */
export function revalidateSite() {
  revalidatePath("/", "layout");
}

export function revalidateBlog(slug?: string | null) {
  revalidatePath("/blog");
  if (slug) revalidatePath(`/blog/${slug}`);
  revalidatePath("/sitemap.xml");
  revalidatePath("/");
}
