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
      <div className="max-w-[1240px] mx-auto px-6 py-14 flex justify-between gap-10">
        <div className="flex flex-col items-center justify-between">
          <Logo variant="stacked" inverted />
          <p className="heading-italic text-base mt-4">©2026 Läyrd. All Rights Reserved.</p>
        </div>

        <div className="flex gap-20">
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="title text-[32px] leading-[41px] tracking-[0.15em]">{col.title}</h4>
              <ul>
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="font-serif italic font-semibold text-xl leading-[41px] tracking-[-0.02em] hover:text-cookie"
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

      <div className="max-w-[1240px] mx-auto px-6 pb-10 -mt-14 flex justify-end gap-6 text-cookie text-5xl">
        <Link href="#" aria-label="Share">
          <PiShareNetwork />
        </Link>
        <Link href="https://instagram.com/l.a.y.r.d" aria-label="Instagram">
          <PiInstagramLogo />
        </Link>
      </div>
    </footer>
  );
}
