"use client";

import Link from "next/link";
import Image from "next/image";
import { PiArrowRight } from "react-icons/pi";
import { useStoreProducts } from "@/lib/useStoreProducts";
import Reveal from "@/app/components/Reveal";

/** "Our featured collection" — products marked "Highlight on home page" in the admin. */
export default function FeaturedProducts() {
  const { products } = useStoreProducts();
  const featured = (products.some((p) => p.featured) ? products.filter((p) => p.featured) : products).slice(0, 3);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 lg:gap-[84px] mt-8 md:mt-[45px]">
      {featured.map((product, i) => (
        <Reveal key={product.productID} delay={i * 120} className="group max-w-[350px] w-full mx-auto">
          <Link href={`/products/${product.productID}`} className="relative block aspect-square overflow-hidden">
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 100vw, 350px"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            />
            <span className="absolute top-3 left-3 bg-cream text-black btn-label text-[10px] px-2 py-1 opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
              From ${product.price}
            </span>
          </Link>
          <h3 className="font-serif italic font-semibold text-xl tracking-[-0.02em] mt-6 transition-colors group-hover:text-choco">{product.name}</h3>
          <p className="font-serif text-base leading-[1.4] mt-1 min-h-[45px]">{product.description}</p>
          <Link
            href={`/products/${product.productID}`}
            className="group/btn mt-6 h-11 md:h-10 bg-black text-cream btn-label text-lg md:text-xl flex items-center justify-center gap-2 hover:bg-choco transition-colors"
          >
            Order now <PiArrowRight className="text-base transition-transform duration-300 group-hover/btn:translate-x-1.5" aria-hidden="true" />
          </Link>
        </Reveal>
      ))}
    </div>
  );
}
