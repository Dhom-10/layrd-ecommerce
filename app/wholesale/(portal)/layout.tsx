"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { PiSquaresFour, PiStorefront, PiTote, PiGear, PiSignOut, PiSun, PiMoon } from "react-icons/pi";
import { useAuth } from "@/context/AuthContext";
import { SpiralMark } from "@/app/components/Logo";

const nav = [
  { href: "/wholesale", label: "Dashboard", icon: PiSquaresFour },
  { href: "/wholesale/catalog", label: "Catalog", icon: PiStorefront },
  { href: "/wholesale/orders", label: "Orders", icon: PiTote },
  { href: "/wholesale/settings", label: "Settings", icon: PiGear },
];

// Same light/dark choice as the admin panel, so it feels like one system
const THEME_KEY = "layrd-admin-theme";

export default function WholesaleLayout({ children }: { children: React.ReactNode }) {
  const { user, ready, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const allowed = user?.role === "wholesale" || user?.role === "admin";
  const [light, setLight] = useState(false);

  useEffect(() => {
    if (ready && !allowed) router.replace("/wholesale/login");
  }, [ready, allowed, router]);

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read saved choice once after mount (localStorage is client-only)
      setLight(localStorage.getItem(THEME_KEY) === "light");
    } catch {}
  }, []);

  const toggleTheme = () => {
    const next = !light;
    setLight(next);
    try {
      localStorage.setItem(THEME_KEY, next ? "light" : "dark");
    } catch {}
  };

  if (!ready || !allowed) {
    return (
      <div className="admin-theme min-h-screen bg-adm-bg text-adm-fg flex items-center justify-center gap-3 font-montserrat">
        <SpiralMark className="w-6 h-6 animate-spin [animation-duration:2s]" />
        Checking access…
      </div>
    );
  }

  const name = user.company ?? user.name ?? "Partner";

  return (
    <div className={`admin-theme ${light ? "admin-light" : ""} min-h-screen bg-adm-bg text-adm-fg font-montserrat`}>
      <header className="sticky top-0 z-40 bg-adm-panel/90 backdrop-blur border-b border-adm-line">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 h-16 flex items-center gap-6">
          <Link href="/wholesale" className="flex items-center gap-3 shrink-0" aria-label="Wholesale dashboard">
            <SpiralMark className="w-8 h-8" tone={light ? "black" : "white"} />
            <span className="leading-none">
              <span className="block font-sans font-semibold tracking-[0.3em] text-adm-title">LÄYRD</span>
              <span className="block font-serif italic text-xs text-adm-muted mt-0.5">Wholesale</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Wholesale">
            {nav.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-2 h-9 px-3 rounded-md text-[13px] tracking-wide transition-colors ${
                    active ? "bg-cookie/15 text-adm-accent" : "text-adm-muted hover:bg-adm-raised hover:text-adm-fg"
                  }`}
                >
                  <Icon className="text-lg" aria-hidden="true" />
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <button onClick={toggleTheme} className="size-10 rounded-md flex items-center justify-center text-xl hover:bg-adm-raised" aria-label={light ? "Switch to dark mode" : "Switch to light mode"}>
              {light ? <PiMoon /> : <PiSun />}
            </button>
            <div className="hidden sm:flex items-center gap-3 border-l border-adm-line pl-4 ml-2 h-9">
              <span className="size-9 rounded-full bg-cookie/20 text-adm-accent font-sans font-semibold flex items-center justify-center" aria-hidden="true">
                {name.charAt(0).toUpperCase()}
              </span>
              <span className="leading-tight">
                <span className="block text-sm">{name}</span>
                <span className="block font-serif italic text-xs text-adm-muted">Wholesale partner</span>
              </span>
            </div>
            <button
              onClick={async () => {
                await logout();
                router.push("/wholesale/login");
              }}
              className="size-10 rounded-md flex items-center justify-center text-xl text-red-400 hover:bg-red-500/10 ml-1"
              aria-label="Sign out"
              title="Sign out"
            >
              <PiSignOut />
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        <nav className="md:hidden flex gap-1 px-4 pb-3 overflow-x-auto" aria-label="Wholesale">
          {nav.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 h-8 px-3 rounded-md text-xs whitespace-nowrap ${active ? "bg-cookie/15 text-adm-accent" : "text-adm-muted"}`}
              >
                <Icon aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="px-4 md:px-8 py-8 md:py-10 max-w-[1440px] mx-auto">{children}</main>
    </div>
  );
}
