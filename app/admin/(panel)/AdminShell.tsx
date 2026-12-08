"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { IconType } from "react-icons";
import {
  PiSquaresFour,
  PiPackage,
  PiGift,
  PiTote,
  PiUsers,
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
  PiPlus,
  PiRocketLaunch,
} from "react-icons/pi";
import { useAuth } from "@/context/AuthContext";
import { AdminProvider, useAdmin } from "@/context/AdminContext";
import { LOW_STOCK } from "@/lib/adminData";
import { SpiralMark } from "@/app/components/Logo";

type NavItem = { href: string; label: string; icon: IconType; badge?: "orders" };

const navGroups: { title?: string; items: NavItem[] }[] = [
  { items: [{ href: "/admin", label: "Dashboard", icon: PiSquaresFour }] },
  {
    title: "Store",
    items: [
      { href: "/admin/products", label: "Products", icon: PiPackage },
      { href: "/admin/bundles", label: "Bundles", icon: PiGift },
      { href: "/admin/releases", label: "Releases", icon: PiRocketLaunch },
    ],
  },
  {
    title: "Sales",
    items: [
      { href: "/admin/orders", label: "Orders", icon: PiTote, badge: "orders" },
      { href: "/admin/customers", label: "Customers", icon: PiUsers },
      { href: "/admin/promotions", label: "Promotions", icon: PiTag },
    ],
  },
  { title: "Insights", items: [{ href: "/admin/analytics", label: "Analytics", icon: PiChartBar }] },
];

const THEME_KEY = "layrd-admin-theme";

/** Lets admin pages (e.g. Settings) read and change light/dark mode. */
const AdminThemeContext = createContext<{ light: boolean; setLight: (light: boolean) => void }>({ light: false, setLight: () => {} });
export const useAdminTheme = () => useContext(AdminThemeContext);

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, ready } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (ready && user?.role !== "admin") router.replace(`/wholesale/login?next=${encodeURIComponent(pathname)}`);
  }, [ready, user, router, pathname]);

  if (!ready || user?.role !== "admin") {
    return (
      <div className="admin-theme min-h-screen bg-adm-bg text-adm-fg flex items-center justify-center gap-3 font-sans">
        <SpiralMark className="w-6 h-6 animate-spin [animation-duration:2s]" />
        Checking access…
      </div>
    );
  }

  return (
    <AdminProvider>
      <ShellLayout>{children}</ShellLayout>
    </AdminProvider>
  );
}

function ShellLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const { orders, products } = useAdmin();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [light, setLight] = useState(false);
  const [search, setSearch] = useState("");

  // Remember the light/dark choice between visits
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read saved choice once after mount (localStorage is client-only)
      setLight(localStorage.getItem(THEME_KEY) === "light");
    } catch {}
  }, []);
  const setTheme = (next: boolean) => {
    setLight(next);
    try {
      localStorage.setItem(THEME_KEY, next ? "light" : "dark");
    } catch {}
  };
  const toggleTheme = () => setTheme(!light);

  // Close the mobile menu after navigating
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset UI on route change
    setMenuOpen(false);
  }, [pathname]);

  const openOrders = orders.filter((o) => o.status === "Processing").length;
  const needsAttention =
    orders.some((o) => o.paymentStatus === "unpaid" && o.status !== "Refunded") ||
    products.some((p) => p.visible && p.stock <= (p.lowStockAlert ?? LOW_STOCK));

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  const firstName = user?.name?.split(" ")[0] ?? "Admin";

  const navLink = ({ href, label, icon: Icon, badge }: NavItem) => {
    const active = isActive(href);
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        className={`group flex items-center gap-3 h-10 px-3 rounded-md font-montserrat text-[13px] tracking-wide transition-colors ${
          active ? "bg-cookie/15 text-adm-accent" : "text-adm-muted hover:bg-adm-raised hover:text-adm-fg"
        }`}
      >
        <Icon className="text-xl shrink-0" aria-hidden="true" />
        <span className="flex-1">{label}</span>
        {badge === "orders" && openOrders > 0 && (
          <span className="min-w-5 h-5 px-1.5 rounded-full bg-cookie text-black text-[11px] font-semibold flex items-center justify-center" aria-label={`${openOrders} orders processing`}>
            {openOrders}
          </span>
        )}
      </Link>
    );
  };

  const sidebar = (
    <aside className="w-[248px] bg-adm-panel border-r border-adm-line flex flex-col h-full">
      <div className="px-5 pt-6 pb-4">
        <Link href="/admin" className="flex items-center gap-3" aria-label="Admin dashboard">
          <SpiralMark className="w-9 h-9" tone={light ? "black" : "white"} />
          <span>
            <span className="block font-sans font-semibold tracking-[0.3em] text-adm-title leading-none">LÄYRD</span>
            <span className="block font-serif italic text-sm text-adm-muted mt-1">Admin</span>
          </span>
        </Link>
        <Link
          href="/admin/products?new=1"
          className="mt-6 w-full h-10 bg-cookie text-black text-[13px] font-montserrat font-medium rounded-md flex items-center justify-center gap-2 hover:bg-cream transition-colors"
        >
          <PiPlus aria-hidden="true" /> New product
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4 flex flex-col gap-1" aria-label="Admin">
        {navGroups.map((g, i) => (
          <div key={g.title ?? i} className="flex flex-col gap-0.5">
            {g.title && <p className="px-3 pt-4 pb-1 font-montserrat text-[11px] uppercase tracking-[0.15em] text-adm-muted/70">{g.title}</p>}
            {g.items.map(navLink)}
          </div>
        ))}
      </nav>

      <div className="border-t border-adm-line p-3 flex flex-col gap-0.5">
        {navLink({ href: "/admin/settings", label: "Settings", icon: PiGear })}
        <button
          onClick={async () => {
            await logout();
            router.push("/wholesale/login");
          }}
          className="flex items-center gap-3 h-10 px-3 rounded-md font-montserrat text-[13px] tracking-wide text-red-400 hover:bg-red-500/10 transition-colors"
        >
          <PiSignOut className="text-xl" aria-hidden="true" /> Sign out
        </button>
      </div>
    </aside>
  );

  return (
    <div className={`admin-theme ${light ? "admin-light" : ""} min-h-screen flex bg-adm-bg text-adm-fg`}>
      {/* Desktop sidebar */}
      <div className="hidden lg:block sticky top-0 h-screen shrink-0">{sidebar}</div>

      {/* Mobile sidebar */}
      {menuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="h-full shadow-2xl">{sidebar}</div>
          <button className="flex-1 bg-black/50" onClick={() => setMenuOpen(false)} aria-label="Close menu" />
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-40 h-16 bg-adm-bg/85 backdrop-blur border-b border-adm-line flex items-center gap-3 px-4 md:px-8">
          <button className="lg:hidden text-2xl p-1 -ml-1" onClick={() => setMenuOpen((o) => !o)} aria-label={menuOpen ? "Close menu" : "Open menu"}>
            {menuOpen ? <PiX /> : <PiList />}
          </button>
          <p className="lg:hidden font-sans font-semibold tracking-[0.3em] text-adm-title">LÄYRD</p>

          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              const q = search.trim();
              if (!q) return;
              router.push(q.toUpperCase().startsWith("#") || q.toUpperCase().startsWith("ORD") ? `/admin/orders?q=${encodeURIComponent(q)}` : `/admin/customers?q=${encodeURIComponent(q)}`);
            }}
            className="hidden md:flex items-center gap-2 bg-adm-surface border border-adm-line focus-within:border-cookie h-10 px-3 rounded-md w-[320px] transition-colors"
          >
            <PiMagnifyingGlass className="text-lg text-adm-muted" aria-hidden="true" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search orders or customers"
              aria-label="Search orders or customers"
              className="bg-transparent outline-none font-serif text-sm flex-1 placeholder:text-adm-muted"
            />
          </form>

          <div className="ml-auto flex items-center gap-1">
            <Link href="/admin" className="relative size-10 rounded-md flex items-center justify-center text-xl hover:bg-adm-raised" aria-label="Notifications">
              <PiBell />
              {needsAttention && <span className="absolute top-2 right-2 size-2 rounded-full bg-red-500 ring-2 ring-adm-bg" />}
            </Link>
            <button onClick={toggleTheme} className="size-10 rounded-md flex items-center justify-center text-xl hover:bg-adm-raised" aria-label={light ? "Switch to dark mode" : "Switch to light mode"}>
              {light ? <PiMoon /> : <PiSun />}
            </button>
            <div className="hidden md:flex items-center gap-3 border-l border-adm-line pl-4 ml-2 h-9">
              <span className="size-9 rounded-full bg-cookie/20 text-adm-accent font-sans font-semibold flex items-center justify-center" aria-hidden="true">
                {firstName.charAt(0).toUpperCase()}
              </span>
              <span className="leading-tight">
                <span className="block font-montserrat text-sm">{user?.name}</span>
                <span className="block font-serif italic text-xs text-adm-muted">Administrator</span>
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 md:px-8 py-8 md:py-10">
          <AdminThemeContext.Provider value={{ light, setLight: setTheme }}>{children}</AdminThemeContext.Provider>
        </main>
      </div>
    </div>
  );
}
