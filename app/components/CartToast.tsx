"use client";

import { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { PiCheckCircle, PiX, PiArrowRight } from "react-icons/pi";
import { useCart } from "@/context/CartContext";
import { unitPrice } from "@/lib/pricing";

const SHOW_MS = 4000;

/** Small "added to your cart" card that drops in under the header. */
export default function CartToast() {
  const { lastAdded, dismissLastAdded, itemCount } = useCart();

  useEffect(() => {
    if (!lastAdded) return;
    const t = setTimeout(dismissLastAdded, SHOW_MS);
    return () => clearTimeout(t);
  }, [lastAdded, dismissLastAdded]);

  if (!lastAdded) return null;
  const { product, quantity, variant } = lastAdded;

  return (
    <div className="fixed z-[60] top-4 right-4 left-4 sm:left-auto sm:w-[360px]" role="status" aria-live="polite">
      {/* key restarts the entrance + timer when another item is added */}
      <div key={lastAdded.at} className="store-toast bg-black text-cream shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-4 pt-3">
          <p className="flex items-center gap-2 btn-label text-xs text-cookie">
            <PiCheckCircle className="text-lg" aria-hidden="true" /> Added to your cart
          </p>
          <button onClick={dismissLastAdded} aria-label="Close" className="text-cream/70 hover:text-cream text-lg">
            <PiX />
          </button>
        </div>
        <div className="flex gap-4 px-4 py-3">
          <div className="relative size-16 shrink-0 overflow-hidden">
            <Image src={product.imageUrl} alt="" fill sizes="64px" className="object-cover" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="heading-italic text-lg truncate">{product.name}</p>
            <p className="font-serif text-xs text-cream/70 mt-0.5">
              {variant ? `${variant} · ` : ""}Qty {quantity}
            </p>
            <p className="font-serif italic text-cookie mt-1">${(unitPrice(product, variant) * quantity).toFixed(2)}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-px bg-cream/15">
          <button onClick={dismissLastAdded} className="bg-black h-11 btn-label text-xs hover:bg-[#1c1c1c] transition-colors">
            Keep shopping
          </button>
          <Link href="/cart" onClick={dismissLastAdded} className="group bg-cookie text-black h-11 btn-label text-xs flex items-center justify-center gap-2 hover:bg-cream transition-colors">
            View cart ({itemCount}) <PiArrowRight className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
        <div className="h-0.5 bg-cookie store-timer" style={{ animationDuration: `${SHOW_MS}ms` }} aria-hidden="true" />
      </div>
    </div>
  );
}
