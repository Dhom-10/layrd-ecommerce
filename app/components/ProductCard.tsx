"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { PiCheck, PiTote, PiArrowRight } from "react-icons/pi";
import { Product } from "@/types/models";
import { useCart } from "@/context/CartContext";
import { defaultVariant as pickDefault } from "@/lib/pricing";

export default function ProductCard({ product }: { product: Product & { stock?: number } }) {
  const soldOut = product.stock === 0;
  const lowStock = !soldOut && product.stock !== undefined && product.stock <= 5;
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const defaultVariant = pickDefault(product);

  function handleAdd() {
    addItem(product, 1, defaultVariant);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <div className="group w-full flex flex-col">
      <Link href={`/products/${product.productID}`} className="relative block w-full aspect-square overflow-hidden bg-cream-dark" aria-label={product.name}>
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, 239px"
          className={`object-cover transition-transform duration-700 ease-out group-hover:scale-110 ${soldOut ? "grayscale-[60%]" : ""}`}
        />
        {/* "View details" slides up on hover */}
        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent pt-10 pb-3 px-3 flex items-center justify-center gap-2 text-cream btn-label text-[11px] md:text-xs translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out">
          View details <PiArrowRight aria-hidden="true" />
        </span>
        {product.tag && <span className="absolute top-2 right-2 bg-black text-cream btn-label text-[10px] px-2 py-1">{product.tag}</span>}
        {soldOut && <span className="absolute top-2 left-2 bg-cream text-black btn-label text-[10px] px-2 py-1">Sold out</span>}
        {lowStock && <span className="absolute top-2 left-2 bg-choco text-cream btn-label text-[10px] px-2 py-1">Only {product.stock} left</span>}
      </Link>
      <div className="flex justify-between gap-2 mt-3 md:mt-4 font-serif italic font-semibold text-base md:text-xl tracking-[-0.02em]">
        <Link href={`/products/${product.productID}`} className="hover:text-choco transition-colors">
          {product.name}
        </Link>
        <span className="shrink-0 transition-colors group-hover:text-choco">{product.price}$</span>
      </div>
      <button
        onClick={handleAdd}
        disabled={soldOut}
        className={`group/btn relative overflow-hidden disabled:bg-black/40 disabled:cursor-not-allowed mt-3 h-10 md:h-[37px] text-cream btn-label text-xs md:text-base flex items-center justify-center gap-2 transition-colors active:scale-[0.98] ${
          added ? "bg-choco" : "bg-black hover:bg-choco"
        }`}
      >
        {soldOut ? (
          "Sold out"
        ) : added ? (
          <>
            <PiCheck aria-hidden="true" /> Added
          </>
        ) : (
          <>
            <PiTote className="-ml-6 opacity-0 transition-all duration-300 group-hover/btn:ml-0 group-hover/btn:opacity-100" aria-hidden="true" />
            Add to cart
          </>
        )}
      </button>
    </div>
  );
}
