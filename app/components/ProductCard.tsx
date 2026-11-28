"use client";

import Link from "next/link";
import { Product } from "@/types/models";
import { useCart } from "@/context/CartContext";

export default function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const defaultVariant = product.options?.values[0];

  return (
    <div className="w-[239px] flex flex-col">
      <Link href={`/products/${product.productID}`} className="relative block w-[239px] h-[239px] overflow-hidden">
        <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
        {product.tag && (
          <span className="absolute top-2 right-2 bg-black text-cream btn-label text-[10px] px-2 py-1">
            {product.tag}
          </span>
        )}
      </Link>
      <div className="flex justify-between mt-4 font-serif italic font-semibold text-xl tracking-[-0.02em]">
        <Link href={`/products/${product.productID}`} className="hover:text-choco">
          {product.name}
        </Link>
        <span>{product.price}$</span>
      </div>
      <button
        onClick={() => addItem(product, 1, defaultVariant)}
        className="mt-3 h-[37px] bg-black text-cream btn-label text-base hover:bg-choco transition-colors"
      >
        Add to cart
      </button>
    </div>
  );
}
