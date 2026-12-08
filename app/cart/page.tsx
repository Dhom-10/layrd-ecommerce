"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { PiArrowLeft, PiArrowRight, PiMinus, PiPlus, PiTrash, PiTote, PiTruck } from "react-icons/pi";
import { useCart } from "@/context/CartContext";
import Header from "@/app/components/Header";
import Footer from "@/app/components/footer";
import PageBanner from "@/app/components/PageBanner";
import PromoCodeInput from "@/app/components/PromoCodeInput";
import { unitPrice } from "@/lib/pricing";
import { useStoreSettings } from "@/lib/useStoreSettings";
import { useStoreProducts } from "@/lib/useStoreProducts";
import ProductCard from "@/app/components/ProductCard";
import Reveal from "@/app/components/Reveal";

export default function CartPage() {
  const router = useRouter();
  const { items, getTotal, getDiscount, removeItem, increaseQuantity, decreaseQuantity } = useCart();
  const settings = useStoreSettings();
  const { products } = useStoreProducts();

  if (items.length === 0) {
    return (
      <>
        <Header />
        <PageBanner title="YOUR CART" />
        <main className="flex-1 px-5 md:px-12 lg:px-[113px] pt-14 md:pt-[80px] pb-20 md:pb-[120px]">
          <div className="flex flex-col items-center text-center store-rise">
            <span className="size-24 rounded-full border-2 border-black flex items-center justify-center text-5xl store-bob" aria-hidden="true">
              <PiTote />
            </span>
            <h2 className="title text-2xl md:text-4xl mt-8">Your cart is empty</h2>
            <p className="heading-italic text-lg md:text-xl mt-3 text-black/70">Find something sweet to add.</p>
            <Link
              href="/products"
              className="group mt-8 w-full max-w-[350px] h-12 bg-black text-cream btn-label text-sm flex items-center justify-center gap-2 hover:bg-choco transition-colors"
            >
              Explore our treats <PiArrowRight className="transition-transform duration-300 group-hover:translate-x-1.5" aria-hidden="true" />
            </Link>
          </div>

          {products.length > 0 && (
            <section className="mt-16 md:mt-24 max-w-[1000px] mx-auto">
              <h3 className="title text-lg md:text-2xl border-b-[3px] border-cookie pb-3">Popular right now</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 md:gap-[60px] mt-8">
                {(products.some((p) => p.featured) ? products.filter((p) => p.featured) : products).slice(0, 3).map((p, i) => (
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

  const subtotal = getTotal();
  const discount = getDiscount();
  const tax = (subtotal - discount) * settings.tax_rate;
  const total = subtotal - discount + tax;
  const freeOver = settings.free_delivery_over;
  const toFree = Math.max(0, freeOver - (subtotal - discount));

  return (
    <>
      <Header />
      <PageBanner title="YOUR CART" />

      <main className="flex-1 px-5 md:px-12 lg:px-[113px] pt-8 md:pt-[90px] pb-16 md:pb-[140px] flex flex-col lg:flex-row gap-10 justify-between items-start">
        {/* Line items */}
        <section className="w-full lg:w-[742px]">
          <div className="hidden md:grid grid-cols-[1fr_200px_90px] title text-xl pb-3 border-b-[3px] border-choco">
            <span>Product</span>
            <span>Quantity</span>
            <span className="text-right">Total</span>
          </div>

          {items.map((item) => {
            const { product, variant, quantity } = item;
            return (
              <div
                key={`${product.productID}-${variant ?? ""}`}
                className="group store-toast grid grid-cols-[1fr_auto] md:grid-cols-[1fr_200px_90px] gap-y-4 items-center py-5 md:py-6 border-b-2 border-cookie/50 last:border-choco last:border-b-[3px] hover:bg-cream-dark/40 transition-colors md:px-2"
              >
                <div className="col-span-2 md:col-span-1 flex items-center gap-4 md:gap-8">
                  <Link href={`/products/${product.productID}`} className="relative w-20 h-20 md:w-[112px] md:h-[112px] overflow-hidden shrink-0">
                    <Image src={product.imageUrl} alt={product.name} fill sizes="112px" className="object-cover transition-transform duration-500 group-hover:scale-110" />
                  </Link>
                  <div>
                    <Link href={`/products/${product.productID}`} className="heading-italic text-xl md:text-[28px] hover:text-choco transition-colors">
                      {product.name}
                    </Link>
                    <p className="font-serif italic text-sm text-black/60 mt-1">${unitPrice(product, variant).toFixed(2)} each</p>
                    {variant && (
                      <p className="font-serif text-xs mt-2">
                        {variant} {product.options?.label === "Size" ? "Size" : "Sweetness"}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-6 md:gap-10">
                  <div className="w-[120px] md:w-[132px] h-11 md:h-[55px] border border-cookie flex items-center justify-between font-serif text-xl">
                    <button
                      onClick={() => decreaseQuantity(product.productID, variant)}
                      aria-label="Decrease quantity"
                      className="h-full w-10 flex items-center justify-center hover:bg-black hover:text-cream transition-colors"
                    >
                      <PiMinus className="text-base" />
                    </button>
                    <span key={quantity} className="store-toast tabular-nums">{quantity}</span>
                    <button
                      onClick={() => increaseQuantity(product.productID, variant)}
                      aria-label="Increase quantity"
                      className="h-full w-10 flex items-center justify-center hover:bg-black hover:text-cream transition-colors"
                    >
                      <PiPlus className="text-base" />
                    </button>
                  </div>
                  <button
                    onClick={() => removeItem(product.productID, variant)}
                    aria-label={`Remove ${product.name}`}
                    className="size-11 rounded-full flex items-center justify-center text-[24px] hover:bg-black hover:text-cream transition-colors"
                  >
                    <PiTrash />
                  </button>
                </div>

                <span key={quantity} className="store-toast heading-italic text-2xl text-right tabular-nums">${(unitPrice(product, variant) * quantity).toFixed(2)}</span>
              </div>
            );
          })}

          <Link href="/products" className="group inline-flex items-center gap-4 mt-8 md:ml-3 title text-base md:text-lg hover:text-choco transition-colors">
            <PiArrowLeft className="transition-transform duration-300 group-hover:-translate-x-1.5" /> Continue Shopping
          </Link>
        </section>

        {/* Order summary */}
        <aside className="w-full lg:w-[331px] border-t-[5px] border-choco pt-6">
          <h2 className="title text-xl md:text-2xl ml-1">Order Summary</h2>

          {freeOver > 0 && (
            <div className="mt-6 border border-black/10 px-4 py-3">
              <p className="flex items-center gap-2 font-serif text-sm">
                <PiTruck className={`text-lg ${toFree === 0 ? "text-choco" : ""}`} aria-hidden="true" />
                {toFree === 0 ? (
                  <span className="font-semibold text-choco">You&apos;ve unlocked free delivery!</span>
                ) : (
                  <span>
                    Add <span className="font-semibold">${toFree.toFixed(2)}</span> more for free delivery
                  </span>
                )}
              </p>
              <div className="mt-2 h-1.5 bg-cream-dark overflow-hidden">
                <div className="h-full bg-choco transition-all duration-500 ease-out" style={{ width: `${Math.min(100, ((subtotal - discount) / freeOver) * 100)}%` }} />
              </div>
            </div>
          )}

          <dl className="mt-8 md:mt-12 space-y-3 font-serif text-sm">
            <Row label="Subtotal" value={`$${subtotal.toFixed(2)}`} />
            {discount > 0 && <Row label="Discount" value={`-$${discount.toFixed(2)}`} />}
            <Row label="Shipping" value="Calculated at Checkout" />
            <Row label="Estimated Tax" value={`$${tax.toFixed(2)}`} />
          </dl>

          <div className="border-t border-cookie mt-7 pt-6 flex justify-between items-center">
            <span className="title text-lg">Total</span>
            <span key={total} className="store-toast heading-italic text-[28px] tabular-nums">${total.toFixed(2)}</span>
          </div>

          <div className="mt-6">
            <PromoCodeInput />
          </div>

          <button
            onClick={() => router.push("/checkout")}
            className="group mt-7 w-full h-14 bg-black text-white btn-label text-sm flex items-center justify-center gap-2 hover:bg-choco transition-colors active:scale-[0.99]"
          >
            Proceed to checkout <PiArrowRight className="transition-transform duration-300 group-hover:translate-x-1.5" />
          </button>
        </aside>
      </main>

      <Footer />
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <dt className="italic">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
