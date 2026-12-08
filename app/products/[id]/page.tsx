"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { PiArchive, PiInfo, PiMinus, PiPlus, PiCheck, PiTote, PiArrowRight } from "react-icons/pi";
import { useStoreProducts } from "@/lib/useStoreProducts";
import { useCart } from "@/context/CartContext";
import { defaultVariant, unitPrice } from "@/lib/pricing";
import Header from "@/app/components/Header";
import Footer from "@/app/components/footer";
import PageBanner from "@/app/components/PageBanner";
import ProductCard from "@/app/components/ProductCard";
import Reveal from "@/app/components/Reveal";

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
  // Where the mouse is over the photo, so the zoom follows it
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);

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

  // Up to 3 other treats, same category first
  const related = [
    ...products.filter((p) => p.productID !== product.productID && p.category === product.category),
    ...products.filter((p) => p.productID !== product.productID && p.category !== product.category),
  ].slice(0, 3);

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
          <div
            className="relative w-full max-w-[573px] mx-auto lg:mx-0 aspect-square shrink-0 overflow-hidden cursor-zoom-in store-rise"
            onMouseMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
            }}
            onMouseLeave={() => setZoom(null)}
          >
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 573px"
              className="object-cover transition-transform duration-300 ease-out"
              style={{ transform: zoom ? "scale(1.6)" : "scale(1)", transformOrigin: zoom ? `${zoom.x}% ${zoom.y}%` : "center" }}
            />
            {product.tag && <span className="absolute top-3 right-3 bg-black text-cream btn-label text-[11px] px-2.5 py-1">{product.tag}</span>}
            {soldOut && <span className="absolute top-3 left-3 bg-cream text-black btn-label text-[11px] px-2.5 py-1">Sold out</span>}
          </div>

          <div className="flex-1 w-full max-w-[573px] mx-auto lg:mx-0 lg:max-w-[543px] store-rise [animation-delay:120ms]">
            <div className="flex justify-between items-end border-b-[3px] border-choco pb-1">
              <h2 className="title text-xl md:text-[28px]">{product.name}</h2>
              <span key={variant} className="store-toast heading-italic text-2xl md:text-[32px] text-choco shrink-0 tabular-nums">${unitPrice(product, variant).toFixed(2)}</span>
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
                      className={`flex-1 sm:flex-none sm:w-[120px] h-11 md:h-10 btn-label text-sm border flex items-center justify-center gap-1.5 transition-all duration-200 active:scale-95 ${
                        variant === v ? "bg-black border-black text-cream" : "bg-transparent border-black text-black hover:bg-cream-dark hover:border-choco hover:text-choco"
                      }`}
                    >
                      {variant === v && <PiCheck className="store-toast" aria-hidden="true" />}
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className={product.options ? "mt-8 md:mt-10" : "mt-10 lg:mt-20"}>
              <h3 className="heading-italic text-2xl">Quantity</h3>
              <div className="mt-4 w-[140px] h-12 border border-black flex items-center justify-between font-serif">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  className="h-full w-11 flex items-center justify-center hover:bg-black hover:text-cream disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-black transition-colors"
                >
                  <PiMinus />
                </button>
                <span key={quantity} className="store-toast text-lg tabular-nums">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                  aria-label="Increase quantity"
                  className="h-full w-11 flex items-center justify-center hover:bg-black hover:text-cream transition-colors"
                >
                  <PiPlus />
                </button>
              </div>
            </div>

            <button
              onClick={handleAdd}
              disabled={soldOut}
              className={`group disabled:bg-black/40 disabled:cursor-not-allowed mt-8 md:mt-10 w-full h-12 text-white btn-label text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.99] ${
                added ? "bg-choco" : "bg-black hover:bg-choco"
              }`}
            >
              {soldOut ? (
                "Sold out — back soon"
              ) : added ? (
                <>
                  <PiCheck /> Added to cart
                </>
              ) : (
                <>
                  <PiTote className="transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" aria-hidden="true" />
                  Add to cart · ${(unitPrice(product, variant) * quantity).toFixed(2)}
                </>
              )}
            </button>
          </div>
        </div>

        <div className="border-b-[3px] border-choco mt-11" />

        <ul className="lg:ml-[644px] mt-8 md:mt-12 space-y-3 font-serif text-[13px]">
          <li className="flex items-center gap-4 border border-black/10 hover:border-choco/40 px-4 py-3 transition-colors">
            <PiArchive className="text-xl shrink-0 text-choco" />
            {product.shelfLife ?? "Keep refrigerated"}. Best enjoyed at room temperature.
          </li>
          <li className="flex items-center gap-4 border border-black/10 hover:border-choco/40 px-4 py-3 transition-colors">
            <PiInfo className="text-xl shrink-0 text-choco" />
            {product.allergens && product.allergens.length > 0
              ? `Contains: ${product.allergens.join(", ")}. `
              : ""}
            Produced in a facility that also processes nuts.
          </li>
        </ul>

        {related.length > 0 && (
          <section className="mt-16 md:mt-24">
            <div className="flex flex-wrap justify-between items-baseline gap-3 border-b-[3px] border-cookie pb-3">
              <h2 className="title text-xl md:text-[28px]">You may also like</h2>
              <Link href="/products" className="group inline-flex items-center gap-2 heading-italic text-lg underline underline-offset-4 hover:text-choco transition-colors">
                View all <PiArrowRight className="text-sm transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 md:gap-[70px] mt-8">
              {related.map((p, i) => (
                <Reveal key={p.productID} delay={i * 100}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </>
  );
}
