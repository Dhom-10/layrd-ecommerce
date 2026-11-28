"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { PiArrowLeft, PiArrowRight, PiMinus, PiPlus, PiTrash } from "react-icons/pi";
import { useCart } from "@/context/CartContext";
import Header from "@/app/components/Header";
import Footer from "@/app/components/footer";
import PageBanner from "@/app/components/PageBanner";
import PromoCodeInput from "@/app/components/PromoCodeInput";
import { unitPrice } from "@/lib/pricing";
import { useStoreSettings } from "@/lib/useStoreSettings";

export default function CartPage() {
  const router = useRouter();
  const { items, getTotal, getDiscount, removeItem, increaseQuantity, decreaseQuantity } = useCart();
  const settings = useStoreSettings();

  if (items.length === 0) {
    return (
      <>
        <Header />
        <PageBanner />
        <main className="flex-1 flex flex-col items-center pt-16 md:pt-[96px] pb-24 md:pb-[200px] px-5 text-center">
          <h1 className="font-sans font-bold text-4xl md:text-5xl tracking-[0.1em] text-ink">Cart Empty</h1>
          <p className="font-serif text-sm mt-14">Your cart is empty. Find something sweet to add!</p>
          <Link
            href="/products"
            className="mt-16 md:mt-[150px] w-full max-w-[370px] h-[57px] bg-cream-dark border border-black/20 font-montserrat text-xl tracking-[0.1em] flex items-center justify-center hover:bg-black hover:text-cream transition-colors"
          >
            Add New Item to Cart
          </Link>
        </main>
        <Footer />
      </>
    );
  }

  const subtotal = getTotal();
  const discount = getDiscount();
  const tax = (subtotal - discount) * settings.tax_rate;
  const total = subtotal - discount + tax;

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
                className="grid grid-cols-[1fr_auto] md:grid-cols-[1fr_200px_90px] gap-y-4 items-center py-5 md:py-6 border-b-2 border-cookie/50 last:border-choco last:border-b-[3px]"
              >
                <div className="col-span-2 md:col-span-1 flex items-center gap-4 md:gap-8">
                  <Link href={`/products/${product.productID}`} className="relative w-20 h-20 md:w-[112px] md:h-[112px] overflow-hidden shrink-0">
                    <Image src={product.imageUrl} alt={product.name} fill sizes="112px" className="object-cover" />
                  </Link>
                  <div>
                    <p className="heading-italic text-xl md:text-[28px]">{product.name}</p>
                    {variant && (
                      <p className="font-serif text-xs mt-2">
                        {variant} {product.options?.label === "Size" ? "Size" : "Sweetness"}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-6 md:gap-10">
                  <div className="w-[120px] md:w-[128px] h-11 md:h-[55px] border border-cookie flex items-center justify-between px-5 font-serif text-xl">
                    <button onClick={() => decreaseQuantity(product.productID, variant)} aria-label="Decrease quantity">
                      <PiMinus className="text-base" />
                    </button>
                    <span>{quantity}</span>
                    <button onClick={() => increaseQuantity(product.productID, variant)} aria-label="Increase quantity">
                      <PiPlus className="text-base" />
                    </button>
                  </div>
                  <button
                    onClick={() => removeItem(product.productID, variant)}
                    aria-label={`Remove ${product.name}`}
                    className="text-[28px] hover:text-choco"
                  >
                    <PiTrash />
                  </button>
                </div>

                <span className="heading-italic text-2xl text-right">${(unitPrice(product, variant) * quantity).toFixed(2)}</span>
              </div>
            );
          })}

          <Link href="/products" className="inline-flex items-center gap-4 mt-8 md:ml-3 title text-base md:text-lg">
            <PiArrowLeft /> Continue Shopping
          </Link>
        </section>

        {/* Order summary */}
        <aside className="w-full lg:w-[331px] border-t-[5px] border-choco pt-6">
          <h2 className="title text-xl md:text-2xl ml-1">Order Summary</h2>

          <dl className="mt-8 md:mt-12 space-y-3 font-serif text-sm">
            <Row label="Subtotal" value={`$${subtotal.toFixed(2)}`} />
            {discount > 0 && <Row label="Discount" value={`-$${discount.toFixed(2)}`} />}
            <Row label="Shipping" value="Calculated at Checkout" />
            <Row label="Estimated Tax" value={`$${tax.toFixed(2)}`} />
          </dl>

          <div className="border-t border-cookie mt-7 pt-6 flex justify-between items-center">
            <span className="title text-lg">Total</span>
            <span className="heading-italic text-[28px]">${total.toFixed(2)}</span>
          </div>

          <div className="mt-6">
            <PromoCodeInput />
          </div>

          <button
            onClick={() => router.push("/checkout")}
            className="mt-7 w-full h-14 bg-black text-white btn-label text-sm flex items-center justify-center gap-2 hover:bg-choco transition-colors"
          >
            Proceed to checkout <PiArrowRight />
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
