"use client";

import Link from "next/link";
import Image from "next/image";
import { PiArrowUpRight } from "react-icons/pi";
import { useCart } from "@/context/CartContext";
import Header from "@/app/components/Header";
import Footer from "@/app/components/footer";
import PageBanner from "@/app/components/PageBanner";

function deliveryWindow(createdAt: string) {
  const start = new Date(new Date(createdAt).getTime() + 45 * 60 * 1000);
  const end = new Date(start.getTime() + 17 * 60 * 1000);
  const fmt = (d: Date) => d.toLocaleTimeString("en-CA", { hour: "numeric", minute: "2-digit" });
  return `Today, ${fmt(start)} - ${fmt(end)}`;
}

export default function OrderConfirmationPage() {
  const { lastOrder: order } = useCart();

  return (
    <>
      <Header />
      <PageBanner title="RECEIPT" />

      <main className="flex-1 flex flex-col items-center px-5 pt-12 md:pt-[90px] pb-16 md:pb-[110px]">
        {!order ? (
          <div className="text-center">
            <p className="heading-italic text-2xl">No recent order found.</p>
            <Link href="/products" className="underline mt-4 inline-block font-serif italic text-lg">
              Browse our treats
            </Link>
          </div>
        ) : (
          <>
            <h1 className="font-sans font-bold text-3xl md:text-5xl tracking-[0.1em] text-ink text-center">ORDER CONFIRMED</h1>
            <p className="font-serif text-sm text-center max-w-[480px] mt-2">
              Thank you for your order{order.customerName ? `, ${order.customerName.split(" ")[0]}` : ""}. We are
              preparing your selections with care.
            </p>

            <div className="mt-8 w-full max-w-[530px] border-y border-choco grid grid-cols-2 font-montserrat text-sm text-center">
              <div className="py-4 border-r border-choco">
                <p>ORDER NUMBER</p>
                <p className="text-choco mt-2">{order.orderNumber}</p>
              </div>
              <div className="py-4">
                <p>{order.deliveryMethod === "delivery" ? "DoorDash Delivery Estimate" : "Ready for Pickup"}</p>
                <p className="text-choco mt-2">
                  {order.deliveryMethod === "delivery" ? deliveryWindow(order.createdAt) : "123 St. NE — in about 30 min"}
                </p>
              </div>
            </div>

            <section className="mt-6 w-full max-w-[420px] border border-choco/60 border-t-[5px] border-t-choco rounded-sm p-4 md:p-6">
              <h2 className="font-montserrat font-bold text-2xl md:text-3xl text-ink">Order Summary</h2>
              <ul className="mt-4 border border-choco/60 divide-y divide-choco/20">
                {order.items.map(({ product, quantity, variant }) => (
                  <li key={`${product.productID}-${variant ?? ""}`} className="flex gap-3 p-2 items-center">
                    <Image src={product.imageUrl} alt={product.name} width={78} height={78} className="w-16 h-16 md:w-[78px] md:h-[78px] object-cover rounded-xl" />
                    <div className="flex-1">
                      <p className="font-serif italic font-semibold text-base">{product.name}</p>
                      <p className="font-serif text-xs mt-1">{variant ? `${variant} ${product.options?.label}` : "Standard"}</p>
                      <p className="font-serif text-xs">x{quantity}</p>
                    </div>
                    <span className="font-sans font-semibold tracking-wider text-sm">
                      ${(product.price * quantity).toFixed(2)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="mt-4 border border-choco/60 p-2 space-y-3 font-serif text-sm">
                <Row label="Subtotal" value={order.subtotal} />
                {order.discount > 0 && <Row label="Discount" value={-order.discount} />}
                <Row label="Shipping" value={order.shipping} />
                <Row label="Estimated Tax" value={order.tax} />
              </dl>

              <div className="mt-5 border-t border-choco/40 pt-3">
                <div className="border border-choco/60 flex justify-between items-center px-1">
                  <span className="font-sans font-semibold text-xl md:text-2xl tracking-[0.15em]">TOTAL</span>
                  <span className="font-sans font-semibold text-2xl md:text-3xl tracking-[0.1em]">${order.total.toFixed(2)}</span>
                </div>
              </div>
            </section>

            {order.deliveryMethod === "delivery" && (
              <a
                href="https://www.doordash.com/"
                target="_blank"
                rel="noreferrer"
                className="mt-5 w-full max-w-[370px] h-[55px] bg-black text-white font-montserrat text-lg tracking-[0.1em] flex items-center justify-center gap-3 hover:bg-choco transition-colors"
              >
                TRACK ON DOORDASH <PiArrowUpRight />
              </a>
            )}
            <Link
              href="/products"
              className="mt-4 w-full max-w-[370px] h-[55px] bg-cream-dark border border-black/20 font-montserrat text-lg tracking-[0.1em] flex items-center justify-center hover:bg-black hover:text-cream transition-colors"
            >
              RETURN TO SHOP
            </Link>
          </>
        )}
      </main>

      <Footer />
    </>
  );
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between">
      <dt>{label}</dt>
      <dd>{value < 0 ? `-$${Math.abs(value).toFixed(2)}` : `$${value.toFixed(2)}`}</dd>
    </div>
  );
}
