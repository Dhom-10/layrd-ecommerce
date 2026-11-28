"use client";

import Link from "next/link";
import Image from "next/image";
import { useStoreProducts } from "@/lib/useStoreProducts";

/** "Our featured collection" — products marked "Highlight on home page" in the admin. */
export default function FeaturedProducts() {
  const { products } = useStoreProducts();
  const featured = (products.some((p) => p.featured) ? products.filter((p) => p.featured) : products).slice(0, 3);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 lg:gap-[84px] mt-8 md:mt-[45px]">
      {featured.map((product) => (
        <div key={product.productID} className="max-w-[350px] w-full mx-auto">
          <Link href={`/products/${product.productID}`} className="relative block aspect-square overflow-hidden">
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 100vw, 350px"
              className="object-cover hover:scale-105 transition-transform duration-500"
            />
          </Link>
          <h3 className="font-serif italic font-semibold text-xl tracking-[-0.02em] mt-6">{product.name}</h3>
          <p className="font-serif text-base leading-[1.4] mt-1 min-h-[45px]">{product.description}</p>
          <Link
            href={`/products/${product.productID}`}
            className="mt-6 h-11 md:h-10 bg-black text-cream btn-label text-lg md:text-xl flex items-center justify-center hover:bg-choco transition-colors"
          >
            Order now
          </Link>
        </div>
      ))}
    </div>
  );
}
