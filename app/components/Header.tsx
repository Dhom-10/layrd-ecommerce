"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { PiMagnifyingGlass, PiUser, PiTote, PiList, PiX } from "react-icons/pi";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import Logo from "./Logo";

const navLinks = [
  { href: "/products", label: "OUR TREATS" },
  { href: "/products?category=Bundles", label: "BUNDLES" },
  { href: "/event-ordering", label: "EVENT ORDERING" },
  { href: "/about", label: "ABOUT US" },
];

export default function Header() {
  const { itemCount } = useCart();
  const { user } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    setSearchOpen(false);
    setMenuOpen(false);
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
  }

  const icons = (
    <>
      <button onClick={() => setSearchOpen((o) => !o)} aria-label="Search products" aria-expanded={searchOpen}>
        <PiMagnifyingGlass />
      </button>
      <Link href={user ? "/account" : "/login"} aria-label={user ? "My account" : "Log in"}>
        <PiUser />
      </Link>
      <Link href="/cart" aria-label={`Cart, ${itemCount} items`} className="relative">
        <PiTote />
        {itemCount > 0 && (
          <span className="absolute -top-1 -right-2 bg-choco text-white text-[11px] font-sans font-semibold rounded-full min-w-5 h-5 px-1 flex items-center justify-center">
            {itemCount}
          </span>
        )}
      </Link>
    </>
  );

  return (
    <div className="w-full">
      {/* Announcement bar */}
      <div className="bg-black text-cream text-center heading-italic text-sm md:text-2xl py-2 px-4">
        New limited edition out this weekend !{" "}
        <Link href="/products?category=Limited" className="underline">
          Learn more
        </Link>
      </div>

      {/* Main header */}
      <header className="bg-cream relative pt-4 pb-4 md:pt-10 md:pb-8">
        <div className="flex items-center justify-between px-4 md:justify-center md:px-0">
          <button
            className="md:hidden text-3xl"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <PiX /> : <PiList />}
          </button>
          <Logo animated={pathname === "/home"} />
          <div className="flex items-center gap-3 text-[26px] md:text-[32px] md:absolute md:right-14 md:top-[76px]">
            {icons}
          </div>
        </div>

        {/* Desktop nav */}
        <nav className="hidden md:flex justify-center gap-10 lg:gap-[72px] mt-8 font-sans font-semibold text-base lg:text-lg tracking-[0.15em]">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={`underline underline-offset-4 hover:text-choco ${pathname === link.href ? "text-choco" : "text-black"}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Mobile nav */}
        {menuOpen && (
          <nav className="md:hidden border-t border-black/10 mt-4 px-6 py-4 flex flex-col gap-4 font-sans font-semibold tracking-[0.15em]">
            {navLinks.map((link) => (
              <Link key={link.label} href={link.href} onClick={() => setMenuOpen(false)} className="underline underline-offset-4">
                {link.label}
              </Link>
            ))}
            <Link href={user ? "/account" : "/login"} onClick={() => setMenuOpen(false)} className="underline underline-offset-4">
              {user ? "MY ACCOUNT" : "LOG IN / SIGN UP"}
            </Link>
          </nav>
        )}

        {/* Search */}
        {searchOpen && (
          <form onSubmit={submitSearch} className="mx-4 md:mx-auto md:max-w-xl mt-4 flex border border-black bg-white" role="search">
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search treats, e.g. tiramisu"
              aria-label="Search products"
              className="flex-1 px-4 py-2 font-serif italic outline-none bg-transparent"
            />
            <button type="submit" className="bg-black text-cream btn-label text-xs px-5">
              Search
            </button>
          </form>
        )}
      </header>
    </div>
  );
}
