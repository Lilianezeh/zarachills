import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import OrderNowButton from "@/components/layout/OrderNowButton";
import WhatsAppButton from "@/components/layout/WhatsAppButton";
import { getSettings } from "@/lib/data";

// Public pages are ISR: rebuilt at most every 5 minutes (and on revalidatePath from admin).
export const revalidate = 300;

export default async function ShopLayout({ children }: LayoutProps<"/">) {
  const settings = await getSettings();

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-dark-700 transition-colors duration-300">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} />
      <WhatsAppButton number={settings?.whatsapp_number} />
      <OrderNowButton />
    </div>
  );
}
