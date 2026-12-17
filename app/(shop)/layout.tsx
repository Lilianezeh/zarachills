import ShopShell from "@/components/layout/ShopShell";

// Public pages are ISR: rebuilt at most every 5 minutes (and on revalidatePath from admin).
export const revalidate = 300;

export default function ShopLayout({ children }: LayoutProps<"/">) {
  return <ShopShell>{children}</ShopShell>;
}
