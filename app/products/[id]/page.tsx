"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { PiArchive, PiInfo, PiMinus, PiPlus, PiCheck } from "react-icons/pi";
import { useStoreProducts } from "@/lib/useStoreProducts";
import { useCart } from "@/context/CartContext";
import { defaultVariant, unitPrice } from "@/lib/pricing";
import Header from "@/app/components/Header";
import Footer from "@/app/components/footer";
import PageBanner from "@/app/components/PageBanner";

export default function ProductDetailsPage() {
  const params = useParams();
  const { products, ready } = useStoreProducts();
  const product = products.find((p) => p.productID === Number(params.id));
  const soldOut = product?.stock === 0;
  const { addItem } = useCart();

  const [chosenVariant, setVariant] = useState<string | undefined>();
  const variant = chosenVariant ?? (product ? defaultVariant(product) : undefined);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  if (!product && !ready) {
    return (
      <>
        <Header />
        <PageBanner parent={{ label: "OUR TREATS", href: "/products" }} title="" />
        <main className="flex-1 py-20 text-center font-serif italic">Loading…</main>
        <Footer />
      </>
    );
  }

  if (!product) {
    return (
      <>
        <Header />
        <PageBanner parent={{ label: "OUR TREATS", href: "/products" }} title="NOT FOUND" />
        <main className="flex-1 px-5 md:px-[113px] py-20">
          <p className="heading-italic text-2xl">Sorry, we couldn&apos;t find that treat.</p>
          <Link href="/products" className="underline mt-4 inline-block font-serif italic text-lg">
            Back to our treats
          </Link>
        </main>
        <Footer />
      </>
    );
  }

  function handleAdd() {
    if (!product) return;
    addItem(product, quantity, variant);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <>
      <Header />
      <PageBanner parent={{ label: "OUR TREATS", href: "/products" }} title={product.name.toUpperCase()} />

      <main className="flex-1 px-5 md:px-12 lg:px-[127px] pt-8 md:pt-[89px] pb-16 md:pb-[100px]">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-[71px]">
          <div className="relative w-full max-w-[573px] mx-auto lg:mx-0 aspect-square shrink-0 overflow-hidden">
            <Image src={product.imageUrl} alt={product.name} fill priority sizes="(max-width: 1024px) 100vw, 573px" className="object-cover" />
          </div>

          <div className="flex-1 w-full max-w-[573px] mx-auto lg:mx-0 lg:max-w-[543px]">
            <div className="flex justify-between items-end border-b-[3px] border-choco pb-1">
              <h2 className="title text-xl md:text-[28px]">{product.name}</h2>
              <span className="heading-italic text-2xl md:text-[32px] text-choco shrink-0">${unitPrice(product, variant).toFixed(2)}</span>
            </div>

            <p className="font-serif text-base leading-[1.4] mt-6 md:mt-8 max-w-[480px]">
              {product.longDescription ?? product.description}
            </p>

            {product.options && (
              <div className="mt-10 lg:mt-20">
                <h3 className="heading-italic text-2xl">{product.options.label}</h3>
                <div className="flex gap-3 md:gap-6 mt-5" role="radiogroup" aria-label={product.options.label}>
                  {product.options.values.map((v) => (
                    <button
                      key={v}
                      onClick={() => setVariant(v)}
                      role="radio"
                      aria-checked={variant === v}
                      className={`flex-1 sm:flex-none sm:w-[112px] h-10 md:h-9 btn-label text-sm text-white transition-colors ${
                        variant === v ? "bg-black" : "bg-choco hover:bg-black/80"
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className={product.options ? "mt-8 md:mt-10" : "mt-10 lg:mt-20"}>
              <h3 className="heading-italic text-2xl">Quantity</h3>
              <div className="mt-4 w-[128px] h-12 border border-black flex items-center justify-between px-3 font-serif">
                <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">
                  <PiMinus />
                </button>
                <span>{quantity}</span>
                <button onClick={() => setQuantity((q) => Math.min(99, q + 1))} aria-label="Increase quantity">
                  <PiPlus />
                </button>
              </div>
            </div>

            <button
              onClick={handleAdd}
              disabled={soldOut}
              className="disabled:bg-black/40 disabled:cursor-not-allowed mt-8 md:mt-10 w-full h-12 md:h-9 bg-black text-white btn-label text-sm flex items-center justify-center gap-2 hover:bg-choco transition-colors"
            >
              {soldOut ? (
                "Sold out — back soon"
              ) : added ? (
                <>
                  <PiCheck /> Added to cart
                </>
              ) : (
                "Add to cart"
              )}
            </button>
            {added && (
              <Link href="/cart" className="block text-right mt-2 font-serif italic underline">
                View cart
              </Link>
            )}
          </div>
        </div>

        <div className="border-b-[3px] border-choco mt-11" />

        <ul className="lg:ml-[644px] mt-8 md:mt-12 space-y-5 md:space-y-6 font-serif text-[13px]">
          <li className="flex items-center gap-6">
            <PiArchive className="text-xl shrink-0" />
            {product.shelfLife ?? "Keep refrigerated"}. Best enjoyed at room temperature.
          </li>
          <li className="flex items-center gap-6">
            <PiInfo className="text-xl shrink-0" />
            {product.allergens && product.allergens.length > 0
              ? `Contains: ${product.allergens.join(", ")}. `
              : ""}
            Produced in a facility that also processes nuts.
          </li>
        </ul>
      </main>

      <Footer />
    </>
  );
}
