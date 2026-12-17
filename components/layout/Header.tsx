"use client";

import SiteImage from "@/components/SiteImage";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDownIcon,
  HeartIcon,
  MenuIcon,
  SearchIcon,
  ShoppingBagIcon,
  XIcon,
} from "@/components/icons";
import ThemeToggle from "@/components/layout/ThemeToggle";
import { useCart } from "@/lib/cart";
import { useOverlay } from "@/lib/use-overlay";
import { NAV_LINKS } from "@/lib/site";
import { useIsAdmin } from "@/lib/use-is-admin";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { count, wishlist } = useCart();
  const isAdmin = useIsAdmin();
  // Signed-in admins also get an Admin item (desktop nav and mobile menu).
  const navLinks = isAdmin ? [...NAV_LINKS, { label: "Admin", path: "/admin" }] : NAV_LINKS;
  const pathname = usePathname();
  const router = useRouter();
  const menuRef = useOverlay<HTMLDivElement>(menuOpen, () => setMenuOpen(false));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu and search whenever the route changes.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- closing menus on navigation
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/shop?q=${encodeURIComponent(query.trim())}`);
      setSearchOpen(false);
      setQuery("");
    }
  };

  return (
    <>
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-full focus:bg-primary-500 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-white/90 dark:bg-dark-700/90 backdrop-blur-lg shadow-md py-2"
            : "bg-transparent py-4"
        }`}
      >
        <nav className="container-x flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group text-center" aria-label="Zarachills home">
            <SiteImage src="/images/logo.png" alt="" width={40} height={40} loading="eager" className="h-10 w-10 object-contain transition-transform group-hover:scale-110" />
            <div className="flex flex-col leading-tight">
              <span className="font-heading font-bold text-lg tracking-tight transition-colors text-primary-600 dark:text-primary-400">
                Zarachills
              </span>
              <span className="font-body text-[10px] font-medium tracking-widest uppercase text-secondary-500">
                Organic Blends
              </span>
            </div>
          </Link>

          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                href={link.path}
                className="px-3 py-2 text-sm font-medium text-dark-600 dark:text-dark-100 hover:text-primary-500 dark:hover:text-primary-400 transition-colors relative group"
              >
                {link.label}
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-primary-500 transition-all duration-300 group-hover:w-full" />
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 rounded-full hover:bg-dark-600/5 dark:hover:bg-white/10 transition-colors"
              aria-label="Search"
              aria-expanded={searchOpen}
            >
              <SearchIcon className="h-5 w-5 text-dark-600 dark:text-dark-100" />
            </button>
            <Link
              href="/wishlist"
              className="p-2 rounded-full hover:bg-dark-600/5 dark:hover:bg-white/10 transition-colors relative"
              aria-label="Wishlist"
            >
              <HeartIcon className="h-5 w-5 text-dark-600 dark:text-dark-100" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-accent-500 text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <Link
              href="/cart"
              className="p-2 rounded-full hover:bg-dark-600/5 dark:hover:bg-white/10 transition-colors relative"
              aria-label="Cart"
            >
              <ShoppingBagIcon className="h-5 w-5 text-dark-600 dark:text-dark-100" />
              {count > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-primary-500 text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center animate-scale-in">
                  {count}
                </span>
              )}
            </Link>
            <Link href="/shop" className="hidden md:inline-flex btn-primary !py-2 !px-4 text-sm">
              Shop Now
            </Link>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="lg:hidden p-2 rounded-full hover:bg-dark-600/5 dark:hover:bg-white/10"
              aria-label="Menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? (
                <XIcon className="h-6 w-6 text-dark-600 dark:text-dark-100" />
              ) : (
                <MenuIcon className="h-6 w-6 text-dark-600 dark:text-dark-100" />
              )}
            </button>
          </div>
        </nav>

        {searchOpen && (
          <div className="container-x mt-2 animate-fade-in-down">
            <form onSubmit={onSearch} className="relative">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products, blends, goals..."
                autoFocus
                aria-label="Search products"
                onKeyDown={(e) => e.key === "Escape" && setSearchOpen(false)}
                className="input-field pr-12"
              />
              <button
                type="submit"
                aria-label="Submit search"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-primary-500 text-white hover:bg-primary-600"
              >
                <SearchIcon className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-dark-600/50 backdrop-blur-sm"
            onClick={() => setMenuOpen(false)}
          />
          <div
            ref={menuRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="absolute top-0 right-0 bottom-0 w-80 max-w-[85vw] bg-white dark:bg-dark-600 shadow-2xl animate-slide-in-right pt-20 pb-6 overflow-y-auto">
            <div className="flex flex-col gap-1 px-4">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  href={link.path}
                  className="flex items-center justify-between px-4 py-3 rounded-xl text-dark-600 dark:text-dark-100 hover:bg-primary-50 dark:hover:bg-primary-500/20 hover:text-primary-600 dark:hover:text-primary-400 transition-colors font-medium"
                >
                  {link.label}
                  <ChevronDownIcon className="h-4 w-4 -rotate-90" />
                </Link>
              ))}
              <Link href="/shop" className="btn-primary mt-4 w-full">
                Shop Now
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
