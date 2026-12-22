"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Heart,
  Home,
  LayoutGrid,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useCartStore } from "@/store/cart-store";
import { useAuth } from "@/components/auth/AuthProvider";
import { listCmsBannersFs } from "@/lib/firebase/firestore-service";
import { CartDrawer } from "@/components/store/CartDrawer";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "DROPS", href: "/shop?collection=drop-04" },
  { label: "TEES", href: "/shop?category=oversized-tees" },
  { label: "SHIRTS", href: "/shop?category=shirts" },
  { label: "OVERSHIRTS", href: "/shop?category=overshirts" },
  { label: "DENIM", href: "/shop?category=baggy-jeans" },
  { label: "CARGOS", href: "/shop?category=cargos" },
  { label: "OUTERWEAR", href: "/shop?category=outerwear" },
];

export function StoreHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [announcement, setAnnouncement] = useState(
    "DROP 04: OBSIDIAN ARCHIVE LIVE NOW // FREE EXPRESS SHIPPING OVER ₹2,499 // CODE: CLUB15"
  );

  const items = useCartStore((s) => s.items);
  const wishlistSlugs = useCartStore((s) => s.wishlistSlugs);
  const { user } = useAuth();

  useEffect(() => {
    setMounted(true);
    let active = true;
    void listCmsBannersFs().then((map) => {
      if (active && map.ANNOUNCEMENT_BAR?.headline) {
        setAnnouncement(map.ANNOUNCEMENT_BAR.headline);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const bagCount = mounted ? items.reduce((sum, i) => sum + i.quantity, 0) : 0;
  const wishCount = mounted ? wishlistSlugs.length : 0;

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    setSearchOpen(false);
    setMenuOpen(false);
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  }

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-[#d6ff00] px-4 py-2 text-center font-mono text-[10px] font-bold tracking-[0.1em] text-[#101010] sm:text-xs">
        <span className="hidden sm:inline">{announcement}</span>
        <span className="sm:hidden">DROP 04 LIVE // FREE EXPRESS SHIPPING ₹2,499+</span>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-[#2e2e2e] bg-[#101010]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 lg:px-8">
          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="flex h-10 w-10 items-center justify-center border border-[#2e2e2e] bg-[#191919] text-white transition hover:border-[#d6ff00] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Wordmark */}
          <Link
            href="/"
            className="flex items-center gap-2 font-display text-xl font-bold tracking-tight text-white sm:text-2xl"
          >
            <span className="inline-block h-2.5 w-2.5 bg-[#d6ff00]" />
            <span>THE_MENS_CLUB</span>
          </Link>

          {/* Desktop Clothing Nav */}
          <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="font-mono text-xs font-semibold tracking-wider text-neutral-300 transition hover:text-[#d6ff00]"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search clothing"
              className="flex h-10 w-10 items-center justify-center border border-[#2e2e2e] bg-[#191919] text-white transition hover:border-[#d6ff00] hover:text-[#d6ff00]"
            >
              <Search className="h-4 w-4" />
            </button>

            <Link
              href={mounted && user ? "/account" : "/login"}
              aria-label={mounted && user ? "Account" : "Sign in"}
              className="relative hidden h-10 w-10 items-center justify-center border border-[#2e2e2e] bg-[#191919] text-white transition hover:border-[#d6ff00] hover:text-[#d6ff00] sm:flex"
            >
              <User className="h-4 w-4" />
              {mounted && user && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#d6ff00]" />
              )}
            </Link>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative hidden h-10 w-10 items-center justify-center border border-[#2e2e2e] bg-[#191919] text-white transition hover:border-[#d6ff00] hover:text-[#d6ff00] sm:flex"
            >
              <Heart className="h-4 w-4" />
              {wishCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center bg-[#d6ff00] px-1 font-mono text-[10px] font-bold text-[#101010]">
                  {wishCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Open shopping bag"
              className="relative flex h-10 items-center gap-2 border border-[#2e2e2e] bg-[#191919] px-3 text-white transition hover:border-[#d6ff00]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="inline-flex h-5 min-w-5 items-center justify-center bg-[#d6ff00] px-1 font-mono text-[11px] font-bold text-[#101010]">
                {bagCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />

      {/* Mobile Drawer Menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMenuOpen(false)}
          />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col border-r border-[#2e2e2e] bg-[#141414] p-6">
            <div className="mb-8 flex items-center justify-between border-b border-[#2e2e2e] pb-4">
              <span className="flex items-center gap-2 font-display text-xl font-bold">
                <span className="h-2.5 w-2.5 bg-[#d6ff00]" />
                THE_MENS_CLUB
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="flex h-9 w-9 items-center justify-center border border-[#2e2e2e] bg-[#202020]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-1 flex-col gap-1 overflow-y-auto">
              <Link
                href="/shop"
                onClick={() => setMenuOpen(false)}
                className="border border-transparent px-3 py-3 font-display text-2xl tracking-wide text-[#d6ff00] hover:border-[#2e2e2e] hover:bg-[#191919]"
              >
                ALL CLOTHING
              </Link>
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="border border-transparent px-3 py-2.5 font-mono text-sm font-semibold text-neutral-200 hover:border-[#2e2e2e] hover:bg-[#191919] hover:text-[#d6ff00]"
                >
                  {link.label}
                </Link>
              ))}
              <div className="my-4 border-t border-[#2e2e2e]" />
              <Link
                href="/wishlist"
                onClick={() => setMenuOpen(false)}
                className="px-3 py-2 font-mono text-xs text-neutral-400 hover:text-white"
              >
                WISHLIST ({wishCount})
              </Link>
              <Link
                href="/account"
                onClick={() => setMenuOpen(false)}
                className="px-3 py-2 font-mono text-xs text-neutral-400 hover:text-white"
              >
                ACCOUNT & ORDERS
              </Link>
              <Link
                href="/journal"
                onClick={() => setMenuOpen(false)}
                className="px-3 py-2 font-mono text-xs text-neutral-400 hover:text-white"
              >
                JOURNAL & SIZE GUIDE
              </Link>
              <Link
                href="/support"
                onClick={() => setMenuOpen(false)}
                className="px-3 py-2 font-mono text-xs text-neutral-400 hover:text-white"
              >
                SUPPORT CONCIERGE
              </Link>
              <Link
                href="/admin"
                onClick={() => setMenuOpen(false)}
                className="mt-4 border border-[#2e2e2e] bg-[#191919] px-3 py-2.5 text-center font-mono text-xs font-semibold text-[#d6ff00]"
              >
                OPEN ADMIN PORTAL →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Search Overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 px-4 pt-24 backdrop-blur-sm">
          <div className="w-full max-w-2xl border border-[#2e2e2e] bg-[#191919] p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-[#d6ff00]">
                SEARCH // MEN&apos;S CLOTHING
              </span>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="border border-[#2e2e2e] bg-[#202020] p-1.5 text-neutral-300 hover:text-white"
                aria-label="Close search"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSearch} className="flex gap-2">
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search oversized tee, cargo pant, denim, bomber..."
                className="flex-1 border border-[#404040] bg-[#101010] px-4 py-3 font-mono text-sm text-white placeholder:text-neutral-500 focus:border-[#d6ff00] focus:outline-none"
              />
              <button
                type="submit"
                className="bg-[#d6ff00] px-6 py-3 font-mono text-xs font-bold text-[#101010] transition hover:bg-[#c5eb00]"
              >
                SEARCH
              </button>
            </form>
            <div className="mt-4 flex flex-wrap gap-2">
              {["420GSM", "Cargo", "Baggy Denim", "Overshirt", "Bomber"].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    router.push(`/shop?q=${encodeURIComponent(tag)}`);
                  }}
                  className="border border-[#2e2e2e] bg-[#202020] px-3 py-1.5 font-mono text-[11px] text-neutral-300 hover:border-[#d6ff00] hover:text-[#d6ff00]"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Fixed Bottom Nav (matches Mobile Storefront mockup) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-4 border-t border-[#2e2e2e] bg-[#101010]/95 backdrop-blur-md lg:hidden"
      >
        {[
          { label: "HOME", href: "/", icon: Home, active: pathname === "/" },
          { label: "SHOP", href: "/shop", icon: LayoutGrid, active: pathname.startsWith("/shop") },
          { label: "SEARCH", href: "#search", icon: Search, active: searchOpen, onClick: () => setSearchOpen(true) },
          { label: "CLUB", href: "/account", icon: User, active: pathname.startsWith("/account") },
        ].map((item) => {
          const Icon = item.icon;
          if (item.onClick) {
            return (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 py-2.5 font-mono text-[10px] font-semibold",
                  item.active ? "text-[#d6ff00]" : "text-neutral-400"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          }
          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 py-2.5 font-mono text-[10px] font-semibold",
                item.active ? "text-[#d6ff00]" : "text-neutral-400"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
