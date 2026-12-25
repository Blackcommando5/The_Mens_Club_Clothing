"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import {
  BarChart3,
  Headphones,
  LayoutGrid,
  Megaphone,
  Menu,
  MessageSquare,
  Package,
  RefreshCcw,
  Settings,
  ShoppingCart,
  Store,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { label: "OVERVIEW", href: "/admin", icon: LayoutGrid },
  { label: "PRODUCTS & INVENTORY", href: "/admin/products", icon: Package },
  { label: "ORDERS & FULFILLMENT", href: "/admin/orders", icon: ShoppingCart },
  { label: "CUSTOMERS (CRM)", href: "/admin/customers", icon: Users },
  { label: "EXCHANGES & RETURNS", href: "/admin/returns", icon: RefreshCcw },
  { label: "SUPPORT INBOX", href: "/admin/support", icon: Headphones },
  { label: "REVIEWS QUEUE", href: "/admin/reviews", icon: MessageSquare },
  { label: "MARKETING & CMS", href: "/admin/marketing", icon: Megaphone },
  { label: "ANALYTICS & REPORTS", href: "/admin/analytics", icon: BarChart3 },
  { label: "SETTINGS & AUDIT", href: "/admin/marketing?tab=settings", icon: Settings },
];

function AdminSidebarInner() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { profile, logout } = useAuth();
  const currentTab = searchParams.get("tab");
  const [open, setOpen] = useState(false);

  if (pathname === "/admin/login") return null;

  const displayName = profile?.name || "Admin Staff";
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const roleLabel = (profile?.role || "STAFF").replace("_", " ");

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-[#f5f5f5]">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-[#e5e5e5] px-5">
          <Link href="/admin" className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo.png"
              alt="The Men's Club logo"
              className="h-10 w-auto shrink-0 object-contain"
            />
            <span className="font-display text-lg font-bold tracking-tight text-black">
              THE_MENS_CLUB
            </span>
            <span className="bg-black px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
              ADMIN
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="text-neutral-500 lg:hidden"
            aria-label="Close admin menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-4 space-y-0.5 px-2">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const isSettingsLink = item.href.includes("tab=settings");
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : isSettingsLink
                  ? pathname === "/admin/marketing" && currentTab === "settings"
                  : item.href === "/admin/marketing"
                    ? pathname === "/admin/marketing" && currentTab !== "settings"
                    : pathname.startsWith(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-3 border-l-2 px-3 py-3 font-mono text-[11px] font-semibold tracking-wider transition",
                  active
                    ? "border-black bg-[#efefef] text-black"
                    : "border-transparent text-neutral-500 hover:bg-[#efefef]/80 hover:text-black"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-[#e5e5e5] p-4">
        <Link
          href="/"
          className="flex items-center justify-center gap-2 border border-[#e5e5e5] bg-white py-2 font-mono text-[10px] font-bold text-neutral-700 hover:border-black hover:text-black"
        >
          <Store className="h-3.5 w-3.5" /> VIEW STOREFRONT
        </Link>
        <button
          type="button"
          onClick={async () => {
            await logout();
            router.replace("/admin/login");
          }}
          className="block w-full text-center font-mono text-[10px] text-neutral-500 hover:text-black"
        >
          SIGN OUT
        </button>
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center bg-black font-mono text-xs font-bold text-white">
            {initials}
          </div>
          <div className="min-w-0">
            <div className="truncate text-xs font-semibold text-black">{displayName}</div>
            <div className="font-mono text-[10px] text-black">{roleLabel}</div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="flex h-14 items-center justify-between border-b border-[#e5e5e5] bg-[#f5f5f5] px-4 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="border border-[#e5e5e5] bg-[#efefef] p-1.5"
          aria-label="Open admin menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2 font-display text-lg font-bold">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo.png"
            alt="The Men's Club logo"
            className="h-8 w-auto shrink-0 object-contain"
          />
          <span>THE_MENS_CLUB</span>
          <span className="bg-black px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
            ADMIN
          </span>
        </div>
        <Link href="/" className="font-mono text-[10px] text-black">
          STORE
        </Link>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="relative z-10 w-64 border-r border-[#e5e5e5]">
            {navContent}
          </aside>
        </div>
      )}

      {/* Desktop Persistent Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-[#e5e5e5] lg:block">
        {navContent}
      </aside>
    </>
  );
}

export function AdminSidebar() {
  return (
    <Suspense fallback={null}>
      <AdminSidebarInner />
    </Suspense>
  );
}
