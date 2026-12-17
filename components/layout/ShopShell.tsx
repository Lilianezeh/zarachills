import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import OrderNowButton from "@/components/layout/OrderNowButton";
import WhatsAppButton from "@/components/layout/WhatsAppButton";
import { getSettings } from "@/lib/data";

/** Header, footer and floating buttons around every public page (and the site-wide 404). */
export default async function ShopShell({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-dark-700 transition-colors duration-300">
      <Header />
      <main id="content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <Footer settings={settings} />
      <WhatsAppButton number={settings?.whatsapp_number} />
      <OrderNowButton />
    </div>
  );
}
