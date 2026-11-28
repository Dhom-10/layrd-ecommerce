import Link from "next/link";
import { PiInstagramLogo, PiShareNetwork } from "react-icons/pi";
import Logo from "./Logo";

const columns = [
  {
    title: "Our Products",
    links: [
      { label: "Drinks", href: "/products?category=Coffee" },
      { label: "Cake-In-A-Can", href: "/products?category=Cakes" },
      { label: "Event Ordering", href: "/event-ordering" },
    ],
  },
  {
    title: "About us",
    links: [
      { label: "The Läyrd Story", href: "/about" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Wholesale", href: "/wholesale/login" },
    ],
  },
  {
    title: "Contact Us",
    links: [
      { label: "Location", href: "/contact" },
      { label: "Email", href: "mailto:hello@layrd.ca" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-black text-white mt-auto">
      <div className="max-w-[1240px] mx-auto px-6 py-10 md:py-14 flex flex-col md:flex-row justify-between gap-10">
        <div className="flex flex-col items-center md:justify-between">
          <Logo variant="stacked" inverted />
          <p className="heading-italic text-sm md:text-base mt-4">©2026 Läyrd. All Rights Reserved.</p>
        </div>

        <div className="grid grid-cols-2 md:flex gap-8 lg:gap-20">
          {columns.map((col) => (
            <div key={col.title}>
              <h2 className="title text-xl md:text-2xl lg:text-[32px] leading-[41px] tracking-[0.15em]">{col.title}</h2>
              <ul>
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="font-serif italic font-semibold text-lg md:text-xl leading-9 md:leading-[41px] tracking-[-0.02em] hover:text-cookie"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-[1240px] mx-auto px-6 pb-10 md:-mt-14 flex justify-center md:justify-end gap-6 text-cookie text-4xl md:text-5xl">
        <Link href="/contact" aria-label="Share">
          <PiShareNetwork />
        </Link>
        <Link href="https://instagram.com/l.a.y.r.d" aria-label="Instagram" target="_blank" rel="noreferrer">
          <PiInstagramLogo />
        </Link>
      </div>
    </footer>
  );
}
