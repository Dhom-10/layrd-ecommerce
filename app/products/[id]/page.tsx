"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { PiArchive, PiInfo, PiMinus, PiPlus, PiCheck } from "react-icons/pi";
import { getProduct } from "@/lib/data";
import { useCart } from "@/context/CartContext";
import Header from "@/app/components/Header";
import Footer from "@/app/components/footer";
import PageBanner from "@/app/components/PageBanner";

export default function ProductDetailsPage() {
  const params = useParams();
  const product = getProduct(Number(params.id));
  const { addItem } = useCart();

  const [variant, setVariant] = useState<string | undefined>(product?.options?.values[0]);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  if (!product) {
    return (
      <>
        <Header />
        <PageBanner parent={{ label: "OUR TREATS", href: "/products" }} title="NOT FOUND" />
        <main className="flex-1 px-[113px] py-20">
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

      <main className="flex-1 px-[127px] pt-[89px] pb-[100px]">
        <div className="flex gap-[71px]">
          <div className="w-[573px] h-[573px] shrink-0 overflow-hidden">
            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
          </div>

          <div className="flex-1 max-w-[543px]">
            <div className="flex justify-between items-end border-b-[3px] border-choco pb-1">
              <h2 className="title text-[28px]">{product.name}</h2>
              <span className="heading-italic text-[32px] text-choco">${product.price.toFixed(2)}</span>
            </div>

            <p className="font-serif text-base leading-[1.4] mt-8 max-w-[480px]">
              {product.longDescription ?? product.description}
            </p>

            {product.options && (
              <div className="mt-20">
                <h3 className="heading-italic text-2xl">{product.options.label}</h3>
                <div className="flex gap-6 mt-5">
                  {product.options.values.map((v) => (
                    <button
                      key={v}
                      onClick={() => setVariant(v)}
                      className={`w-[112px] h-9 btn-label text-sm text-white transition-colors ${
                        variant === v ? "bg-black" : "bg-choco hover:bg-black/80"
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className={product.options ? "mt-10" : "mt-20"}>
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
              className="mt-10 w-full h-9 bg-black text-white btn-label text-sm flex items-center justify-center gap-2 hover:bg-choco transition-colors"
            >
              {added ? (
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

        <ul className="ml-[644px] mt-12 space-y-6 font-serif text-[13px]">
          <li className="flex items-center gap-6">
            <PiArchive className="text-xl shrink-0" />
            Shelf-stable for 6 months. Keep refrigerated. Best enjoyed at room temperature.
          </li>
          <li className="flex items-center gap-6">
            <PiInfo className="text-xl shrink-0" />
            Contains: Wheat, Milk, Eggs. Produced in a facility that also processes nuts.
          </li>
        </ul>
      </main>

      <Footer />
    </>
  );
}
