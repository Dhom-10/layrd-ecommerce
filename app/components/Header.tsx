"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PiMagnifyingGlass, PiUser, PiTote } from "react-icons/pi";
import { useCart } from "@/context/CartContext";
import Logo from "./Logo";

const navLinks = [
  { href: "/products", label: "OUR TREATS" },
  { href: "/products?category=Bundles", label: "BUNDLES" },
  { href: "/event-ordering", label: "EVENT ORDERING" },
  { href: "/about", label: "ABOUT US" },
];

export default function Header() {
  const { itemCount } = useCart();
  const pathname = usePathname();

  return (
    <div className="w-full">
      {/* Announcement bar */}
      <div className="bg-black text-cream text-center heading-italic text-2xl py-2">
        New limited edition out this weekend !{" "}
        <Link href="/products?category=Limited" className="underline">
          Learn more
        </Link>
      </div>

      {/* Main header */}
      <header className="bg-cream relative pt-10 pb-8">
        <div className="flex justify-center">
          <Logo />
        </div>

        <div className="absolute right-14 top-[76px] flex items-center gap-3 text-[32px]">
          <Link href="/products" aria-label="Search products">
            <PiMagnifyingGlass />
          </Link>
          <Link href="/login" aria-label="Account">
            <PiUser />
          </Link>
          <Link href="/cart" aria-label="Cart" className="relative">
            <PiTote />
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-choco text-white text-[11px] font-sans font-semibold rounded-full min-w-5 h-5 px-1 flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </Link>
        </div>

        <nav className="flex justify-center gap-[72px] mt-8 font-sans font-semibold text-lg tracking-[0.15em]">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={`underline underline-offset-4 ${
                pathname === link.href ? "text-choco" : "text-black"
              } hover:text-choco`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </header>
    </div>
  );
}
