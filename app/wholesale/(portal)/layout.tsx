"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { SpiralMark } from "@/app/components/Logo";

const nav = [
  { href: "/wholesale", label: "Dashboard" },
  { href: "/wholesale/catalog", label: "Catalog" },
  { href: "/wholesale/orders", label: "Orders" },
  { href: "/wholesale/settings", label: "Settings" },
];

export default function WholesaleLayout({ children }: { children: React.ReactNode }) {
  const { user, ready, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const allowed = user?.role === "wholesale" || user?.role === "admin";

  useEffect(() => {
    if (ready && !allowed) router.replace("/wholesale/login");
  }, [ready, allowed, router]);

  if (!ready || !allowed) {
    return <div className="min-h-screen bg-[#1c1c1c] text-gold flex items-center justify-center font-montserrat">Checking access…</div>;
  }

  return (
    <div className="min-h-screen bg-[#1c1c1c] text-white font-montserrat">
      <header className="border-b border-gold px-4 md:px-10 py-4 flex flex-wrap items-center gap-x-10 gap-y-3">
        <Link href="/wholesale" className="flex items-baseline gap-3 text-gold">
          <span className="text-3xl tracking-[0.15em] font-semibold">LÄYRD</span>
          <span className="text-sm tracking-wider">wholesale</span>
        </Link>
        <nav className="flex gap-6 md:gap-14 text-sm font-semibold tracking-wider order-3 md:order-none w-full md:w-auto" aria-label="Wholesale">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className={pathname === n.href ? "text-gold underline underline-offset-4" : "hover:text-gold"}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <SpiralMark className="w-8 h-8 border border-white/40 p-1" />
          <span className="text-sm hidden sm:inline">{user.company ?? user.name}</span>
          <button
            onClick={async () => {
              await logout();
              router.push("/wholesale/login");
            }}
            className="text-xs text-red-400 ml-2"
          >
            Sign out
          </button>
        </div>
      </header>
      <main className="px-4 md:px-10 py-8 md:py-10 max-w-[1440px] mx-auto">{children}</main>
    </div>
  );
}
