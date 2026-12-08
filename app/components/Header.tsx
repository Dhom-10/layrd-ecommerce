"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { PiMagnifyingGlass, PiUser, PiTote, PiList, PiX, PiArrowRight } from "react-icons/pi";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import Logo, { SpiralMark } from "./Logo";
import CartToast from "./CartToast";

const navLinks = [
  { href: "/products", label: "OUR TREATS" },
  { href: "/products?category=Bundles", label: "BUNDLES" },
  { href: "/event-ordering", label: "EVENT ORDERING" },
  { href: "/about", label: "ABOUT US" },
];

/** Keeps the brand's underline; it thickens and turns brown on hover and for the current page. */
const navLinkCls = (active: boolean) =>
  `relative py-1 transition-colors after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:bg-current after:transition-all after:duration-300 ${
    active ? "text-choco after:h-[2px]" : "text-black hover:text-choco after:h-px hover:after:h-[2px]"
  }`;

export default function Header() {
  const { itemCount, lastAdded } = useCart();
  const { user } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [compact, setCompact] = useState(false);
  // Changes every time something is added, which replays the cart bounce
  const bump = lastAdded?.at ?? 0;

  // Show the slim sticky bar once the big header has scrolled away
  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 260);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) => pathname === href;

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    setSearchOpen(false);
    setMenuOpen(false);
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
  }

  const iconBtn = "relative size-10 md:size-11 flex items-center justify-center rounded-full transition-colors hover:bg-black/5 hover:text-choco";
  const icons = (
    <>
      <button onClick={() => setSearchOpen((o) => !o)} aria-label="Search products" aria-expanded={searchOpen} className={iconBtn}>
        {searchOpen ? <PiX /> : <PiMagnifyingGlass />}
      </button>
      <Link href={user ? "/account" : "/login"} aria-label={user ? "My account" : "Log in"} className={iconBtn}>
        <PiUser />
      </Link>
      <Link href="/cart" aria-label={`Cart, ${itemCount} items`} className={iconBtn}>
        <span key={bump} className={bump ? "store-bump inline-flex" : "inline-flex"}>
          <PiTote />
        </span>
        {itemCount > 0 && (
          <span
            key={`n${bump}`}
            className={`absolute top-0 right-0 bg-choco text-white text-[11px] font-sans font-semibold rounded-full min-w-5 h-5 px-1 flex items-center justify-center ${bump ? "store-bump" : ""}`}
          >
            {itemCount}
          </span>
        )}
      </Link>
    </>
  );

  return (
    <div className="w-full">
      <CartToast />

      {/* Announcement bar */}
      <div className="bg-black text-cream text-center heading-italic text-sm md:text-2xl py-2 px-4">
        New limited edition out this weekend !{" "}
        <Link href="/products?category=Limited" className="group inline-flex items-center gap-1 underline underline-offset-4 hover:text-cookie transition-colors">
          Learn more <PiArrowRight className="text-sm md:text-lg transition-transform group-hover:translate-x-1" aria-hidden="true" />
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
          <div className="flex items-center gap-1 text-[26px] md:text-[30px] md:absolute md:right-12 md:top-[70px]">{icons}</div>
        </div>

        {/* Desktop nav */}
        <nav className="hidden md:flex justify-center gap-10 lg:gap-[72px] mt-8 font-sans font-semibold text-base lg:text-lg tracking-[0.15em]">
          {navLinks.map((link) => (
            <Link key={link.label} href={link.href} className={navLinkCls(isActive(link.href))} aria-current={isActive(link.href) ? "page" : undefined}>
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Mobile nav */}
        <div className={`md:hidden grid transition-all duration-300 ease-out ${menuOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
          <nav className="overflow-hidden">
            <div className="border-t border-black/10 mt-4 px-6 py-4 flex flex-col gap-4 font-sans font-semibold tracking-[0.15em]">
              {navLinks.map((link) => (
                <Link key={link.label} href={link.href} onClick={() => setMenuOpen(false)} className={`${navLinkCls(isActive(link.href))} self-start`}>
                  {link.label}
                </Link>
              ))}
              <Link href={user ? "/account" : "/login"} onClick={() => setMenuOpen(false)} className={`${navLinkCls(false)} self-start`}>
                {user ? "MY ACCOUNT" : "LOG IN / SIGN UP"}
              </Link>
            </div>
          </nav>
        </div>

        {/* Search */}
        <div className={`grid transition-all duration-300 ease-out ${searchOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0 pointer-events-none"}`}>
          <div className="overflow-hidden">
            <form onSubmit={submitSearch} className="mx-4 md:mx-auto md:max-w-xl mt-4 flex border border-black bg-white focus-within:ring-2 focus-within:ring-cookie/50" role="search">
              <PiMagnifyingGlass className="self-center ml-4 text-xl text-black/50" aria-hidden="true" />
              {searchOpen && (
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search treats, e.g. tiramisu"
                  aria-label="Search products"
                  className="flex-1 px-3 py-2.5 font-serif italic outline-none bg-transparent"
                />
              )}
              <button type="submit" className="bg-black text-cream btn-label text-xs px-5 hover:bg-choco transition-colors">
                Search
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Slim sticky bar */}
      <div
        className={`hidden md:block fixed top-0 inset-x-0 z-50 bg-cream/95 backdrop-blur border-b border-black/10 transition-all duration-300 ease-out ${
          compact ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0 pointer-events-none"
        }`}
        aria-hidden={!compact}
      >
        <div className="h-16 px-8 lg:px-12 flex items-center justify-between gap-6">
          <Link href="/home" className="flex items-center gap-3" tabIndex={compact ? 0 : -1} aria-label="LÄYRD home">
            <SpiralMark className="w-9 h-9" tone="black" />
            <span className="font-sans font-semibold tracking-[0.3em] text-lg">LÄYRD</span>
          </Link>
          <nav className="flex gap-8 lg:gap-12 font-sans font-semibold text-sm tracking-[0.15em]">
            {navLinks.map((link) => (
              <Link key={link.label} href={link.href} tabIndex={compact ? 0 : -1} className={navLinkCls(isActive(link.href))}>
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-1 text-[24px]">
            <button
              onClick={() => {
                window.scrollTo({ top: 0, behavior: "smooth" });
                setSearchOpen(true);
              }}
              aria-label="Search products"
              tabIndex={compact ? 0 : -1}
              className={iconBtn}
            >
              <PiMagnifyingGlass />
            </button>
            <Link href="/cart" aria-label={`Cart, ${itemCount} items`} tabIndex={compact ? 0 : -1} className={iconBtn}>
              <span key={bump} className={bump ? "store-bump inline-flex" : "inline-flex"}>
                <PiTote />
              </span>
              {itemCount > 0 && (
                <span className="absolute top-0 right-0 bg-choco text-white text-[11px] font-sans font-semibold rounded-full min-w-5 h-5 px-1 flex items-center justify-center">{itemCount}</span>
              )}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
