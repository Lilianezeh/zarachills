import type { Metadata, Viewport } from "next";
import { Inter, Poppins } from "next/font/google";
import Analytics from "@/components/Analytics";
import { CartProvider } from "@/lib/cart";
import { NOINDEX, SITE_URL } from "@/lib/site";
import { ThemeProvider } from "@/lib/theme";
import { themeInitScript } from "@/lib/theme-script";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Zarachills Organic Blends",
    template: "%s | Zarachills Organic Blends",
  },
  description: "Organic functional juices made in Nigeria.",
  metadataBase: new URL(SITE_URL),
  // Pages that set their own `robots` are noindex already; none of them sets index: true.
  ...(NOINDEX && { robots: { index: false, follow: false } }),
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the init script adds "dark" before React hydrates.
    <html lang="en" className={`${poppins.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <ThemeProvider>
          <CartProvider>{children}</CartProvider>
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  );
}
