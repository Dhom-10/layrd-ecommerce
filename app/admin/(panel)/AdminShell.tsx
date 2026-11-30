"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  PiStack,
  PiPackage,
  PiGift,
  PiTote,
  PiIdentificationCard,
  PiTag,
  PiChartBar,
  PiGear,
  PiSignOut,
  PiMagnifyingGlass,
  PiBell,
  PiMoon,
  PiSun,
  PiList,
  PiX,
} from "react-icons/pi";
import { useAuth } from "@/context/AuthContext";
import { AdminProvider } from "@/context/AdminContext";
/* eslint-disable @next/next/no-img-element -- brand SVG */
import { SpiralMark } from "@/app/components/Logo";

const nav = [
  { href: "/admin", label: "Dashboard", icon: PiStack },
  { href: "/admin/products", label: "Products", icon: PiPackage },
  { href: "/admin/bundles", label: "Bundles", icon: PiGift },
  { href: "/admin/orders", label: "Orders", icon: PiTote },
  { href: "/admin/customers", label: "Customers", icon: PiIdentificationCard },
  { href: "/admin/promotions", label: "Promotions", icon: PiTag },
  { href: "/admin/analytics", label: "Analytics", icon: PiChartBar },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, ready, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [light, setLight] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (ready && user?.role !== "admin") router.replace(`/wholesale/login?next=${encodeURIComponent(pathname)}`);
  }, [ready, user, router, pathname]);

  if (!ready || user?.role !== "admin") {
    return <div className="min-h-screen bg-[#1c1c1c] text-cream flex items-center justify-center font-sans">Checking access…</div>;
  }

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const sidebar = (
    <aside className="w-[270px] bg-[#1c1c1c] border-r border-cookie flex flex-col h-full">
      <div className="pt-10 px-8 flex flex-col items-center">
        <Link href="/admin" className="flex flex-col items-center text-white" aria-label="Admin dashboard">
          <img src="/brand/white-primary.svg" alt="LÄYRD" className="h-32 w-auto" />
        </Link>
        <p className="font-serif italic text-white self-start mt-3">Admin Dashboard</p>
        <Link
          href="/admin/products?new=1"
          onClick={() => setMenuOpen(false)}
          className="mt-4 w-full h-10 bg-cookie text-black text-xs font-montserrat rounded-sm flex items-center justify-center hover:bg-cream"
        >
          + Create New Product
        </Link>
      </div>

      <nav className="mt-10 px-8 flex flex-col gap-6" aria-label="Admin">
        {nav.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={() => setMenuOpen(false)}
            className={`flex items-center gap-5 font-montserrat text-sm tracking-[0.1em] ${
              isActive(href) ? "text-cookie underline underline-offset-4" : "text-white hover:text-cookie"
            }`}
          >
            <Icon className="text-2xl" aria-hidden="true" />
            {label}
          </Link>
        ))}
      </nav>

      <div className="mt-auto mx-3 border-t border-cookie pt-5 pb-6 px-5 flex flex-col gap-4">
        <Link href="/admin/settings" onClick={() => setMenuOpen(false)} className={`flex items-center gap-5 font-montserrat text-sm tracking-[0.1em] ${isActive("/admin/settings") ? "text-cookie" : "text-white"}`}>
          <PiGear className="text-2xl" aria-hidden="true" /> Settings
        </Link>
        <button
          onClick={async () => {
            await logout();
            router.push("/wholesale/login");
          }}
          className="flex items-center gap-5 font-montserrat text-sm tracking-[0.1em] text-red-500"
        >
          <PiSignOut className="text-2xl" aria-hidden="true" /> Sign Out
        </button>
      </div>
    </aside>
  );

  return (
    <AdminProvider>
      <div className={`min-h-screen flex ${light ? "admin-light" : ""} bg-[#1c1c1c] text-white`}>
        {/* Desktop sidebar */}
        <div className="hidden lg:block sticky top-0 h-screen shrink-0">{sidebar}</div>

        {/* Mobile sidebar */}
        {menuOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div className="h-full">{sidebar}</div>
            <button className="flex-1 bg-black/50" onClick={() => setMenuOpen(false)} aria-label="Close menu" />
          </div>
        )}

        <div className="flex-1 min-w-0 flex flex-col">
          <header className="h-[76px] border-b border-cookie flex items-center gap-4 px-4 md:px-8">
            <button className="lg:hidden text-3xl" onClick={() => setMenuOpen(true)} aria-label="Open menu">
              {menuOpen ? <PiX /> : <PiList />}
            </button>
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                const q = search.trim();
                if (!q) return;
                router.push(q.toUpperCase().startsWith("#") || q.toUpperCase().startsWith("ORD") ? `/admin/orders?q=${encodeURIComponent(q)}` : `/admin/customers?q=${encodeURIComponent(q)}`);
              }}
              className="hidden md:flex items-center gap-3 bg-[#444] h-10 px-4 w-[300px]"
            >
              <PiMagnifyingGlass className="text-xl" aria-hidden="true" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search orders, customers..."
                aria-label="Search orders or customers"
                className="bg-transparent outline-none font-serif text-sm flex-1 placeholder:text-white/80"
              />
            </form>
            <p className="flex-1 text-center font-sans font-semibold text-lg md:text-2xl tracking-[0.2em] text-cream">LÄYRD ADMIN</p>
            <Link href="/admin" className="relative text-2xl" aria-label="Notifications">
              <PiBell />
              <span className="absolute top-0 right-0 size-1.5 rounded-full bg-red-500" />
            </Link>
            <button onClick={() => setLight((l) => !l)} className="text-2xl" aria-label="Toggle light mode">
              {light ? <PiSun /> : <PiMoon />}
            </button>
            <div className="hidden md:flex items-center gap-3 border-l border-cookie pl-4 h-12">
              <SpiralMark className="w-8 h-8" />
              <span className="font-montserrat text-sm">{user.name}</span>
            </div>
          </header>

          <main className="flex-1 px-4 md:px-10 py-8 md:py-12">{children}</main>
        </div>
      </div>
    </AdminProvider>
  );
}
