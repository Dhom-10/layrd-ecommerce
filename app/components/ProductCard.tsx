"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { PiCheck } from "react-icons/pi";
import { Product } from "@/types/models";
import { useCart } from "@/context/CartContext";
import { defaultVariant as pickDefault } from "@/lib/pricing";

export default function ProductCard({ product }: { product: Product & { stock?: number } }) {
  const soldOut = product.stock === 0;
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const defaultVariant = pickDefault(product);

  function handleAdd() {
    addItem(product, 1, defaultVariant);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <div className="w-full flex flex-col">
      <Link href={`/products/${product.productID}`} className="relative block w-full aspect-square overflow-hidden">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, 239px"
          className="object-cover hover:scale-105 transition-transform duration-500"
        />
        {product.tag && (
          <span className="absolute top-2 right-2 bg-black text-cream btn-label text-[10px] px-2 py-1">
            {product.tag}
          </span>
        )}
      </Link>
      <div className="flex justify-between gap-2 mt-3 md:mt-4 font-serif italic font-semibold text-base md:text-xl tracking-[-0.02em]">
        <Link href={`/products/${product.productID}`} className="hover:text-choco">
          {product.name}
        </Link>
        <span className="shrink-0">{product.price}$</span>
      </div>
      <button
        onClick={handleAdd}
        disabled={soldOut}
        className="disabled:bg-black/40 disabled:cursor-not-allowed mt-3 h-10 md:h-[37px] bg-black text-cream btn-label text-xs md:text-base flex items-center justify-center gap-2 hover:bg-choco transition-colors"
      >
        {soldOut ? (
          "Sold out"
        ) : added ? (
          <>
            <PiCheck aria-hidden="true" /> Added
          </>
        ) : (
          "Add to cart"
        )}
      </button>
    </div>
  );
}
