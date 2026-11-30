"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { PiArrowUpRight } from "react-icons/pi";
import Header from "@/app/components/Header";
import Footer from "@/app/components/footer";
import PageBanner from "@/app/components/PageBanner";
import { supabase } from "@/lib/supabase";
import { useStoreSettings } from "@/lib/useStoreSettings";

interface OrderView {
  id: number;
  orderNumber: string;
  createdAt: string;
  status: string;
  cancelReason: string | null;
  paymentStatus: string;
  deliveryMethod: "delivery" | "pickup";
  customerName: string;
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  items: { productId: number; name: string; size: string | null; quantity: number; lineTotal: number; imageUrl: string | null }[];
}

function deliveryWindow(createdAt: string) {
  const start = new Date(new Date(createdAt).getTime() + 45 * 60 * 1000);
  const end = new Date(start.getTime() + 17 * 60 * 1000);
  const fmt = (d: Date) => d.toLocaleTimeString("en-CA", { hour: "numeric", minute: "2-digit" });
  return `${fmt(start)} - ${fmt(end)}`;
}


export default function OrderConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; token?: string; session_id?: string; cancelled?: string }>;
}) {
  const params = use(searchParams);
  const id = Number(params.id);
  const token = params.token ?? "";
  const [order, setOrder] = useState<OrderView | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing">("loading");
  const [payError, setPayError] = useState("");
  const [retrying, setRetrying] = useState(false);
  const settings = useStoreSettings();

  useEffect(() => {
    if (!id || !token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- nothing to load
      setState("missing");
      return;
    }
    (async () => {
      // Coming back from Stripe: ask the server to verify the payment first
      if (params.session_id) {
        const res = await fetch("/api/checkout/confirm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, token, sessionId: params.session_id }),
        });
        if (!res.ok) setPayError((await res.json().catch(() => ({}))).error ?? "We couldn't confirm your payment.");
      }
      const { data } = await supabase.rpc("get_order_by_token", { p_id: id, p_token: token });
      if (data) {
        setOrder(data as OrderView);
        setState("ready");
      } else setState("missing");
    })();
  }, [id, token, params.session_id]);

  async function retryPayment() {
    setRetrying(true);
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, token }),
    });
    const body = await res.json().catch(() => ({}));
    if (body.url) window.location.href = body.url;
    else {
      setPayError(body.error ?? "Payment couldn't start. Please try again.");
      setRetrying(false);
    }
  }

  const cancelled = order?.status === "cancelled";
  const unpaid = order?.paymentStatus === "unpaid" && !cancelled;

  return (
    <>
      <Header />
      <PageBanner title="RECEIPT" />

      <main className="flex-1 flex flex-col items-center px-5 pt-12 md:pt-[90px] pb-16 md:pb-[110px]">
        {state === "loading" && <p className="font-serif italic">Loading your order…</p>}
        {state === "missing" && (
          <div className="text-center">
            <p className="heading-italic text-2xl">We couldn&apos;t find that order.</p>
            <Link href="/products" className="underline mt-4 inline-block font-serif italic text-lg">
              Browse our treats
            </Link>
          </div>
        )}
        {state === "ready" && order && (
          <>
            <h1 className="font-sans font-bold text-3xl md:text-5xl tracking-[0.1em] text-ink text-center">
              {cancelled ? (order.cancelReason === "expired" ? "ORDER EXPIRED" : "ORDER CANCELLED") : unpaid ? "PAYMENT PENDING" : "ORDER CONFIRMED"}
            </h1>
            <p className="font-serif text-sm text-center max-w-[480px] mt-2">
              {cancelled
                ? order.cancelReason === "expired"
                  ? "This order wasn't paid in time, so we released the items. Please place a new order."
                  : "This order was cancelled. Contact us if you have any questions."
                : unpaid
                ? "Your order is saved but hasn't been paid yet. We hold your items for 40 minutes."
                : `Thank you for your order${order.customerName ? `, ${order.customerName.split(" ")[0]}` : ""}. We are preparing your selections with care.`}
            </p>
            {(payError || params.cancelled) && unpaid && (
              <div className="mt-4 text-center">
                <p className="text-sm text-red-700 font-serif">{payError || "Payment was cancelled."}</p>
                <button
                  onClick={retryPayment}
                  disabled={retrying}
                  className="mt-3 h-11 px-8 bg-black text-cream btn-label text-sm disabled:opacity-60"
                >
                  {retrying ? "Opening payment…" : "Pay now"}
                </button>
              </div>
            )}

            <div className="mt-8 w-full max-w-[530px] border-y border-choco grid grid-cols-2 font-montserrat text-sm text-center">
              <div className="py-4 border-r border-choco">
                <p>ORDER NUMBER</p>
                <p className="text-choco mt-2">#{order.orderNumber}</p>
              </div>
              <div className="py-4">
                <p>{order.deliveryMethod === "delivery" ? "DoorDash Delivery Estimate" : "Ready for Pickup"}</p>
                <p className="text-choco mt-2">
                  {order.deliveryMethod === "delivery" ? deliveryWindow(order.createdAt) : `${settings.pickup_address} — in about 30 min`}
                </p>
              </div>
            </div>

            <section className="mt-6 w-full max-w-[420px] border border-choco/60 border-t-[5px] border-t-choco rounded-sm p-4 md:p-6">
              <h2 className="font-montserrat font-bold text-2xl md:text-3xl text-ink">Order Summary</h2>
              <ul className="mt-4 border border-choco/60 divide-y divide-choco/20">
                {order.items.map((item, i) => (
                  <li key={i} className="flex gap-3 p-2 items-center">
                    <Image
                      src={item.imageUrl || "/images/classic-bundle.jpg"}
                      alt={item.name}
                      width={78}
                      height={78}
                      className="w-16 h-16 md:w-[78px] md:h-[78px] object-cover rounded-xl"
                    />
                    <div className="flex-1">
                      <p className="font-serif italic font-semibold text-base">{item.name}</p>
                      <p className="font-serif text-xs mt-1">{item.size || "Standard"}</p>
                      <p className="font-serif text-xs">x{item.quantity}</p>
                    </div>
                    <span className="font-sans font-semibold tracking-wider text-sm">${Number(item.lineTotal).toFixed(2)}</span>
                  </li>
                ))}
              </ul>

              <dl className="mt-4 border border-choco/60 p-2 space-y-3 font-serif text-sm">
                <Row label="Subtotal" value={order.subtotal} />
                {Number(order.discount) > 0 && <Row label="Discount" value={-order.discount} />}
                <Row label="Shipping" value={order.shipping} />
                <Row label="Estimated Tax" value={order.tax} />
              </dl>

              <div className="mt-5 border-t border-choco/40 pt-3">
                <div className="border border-choco/60 flex justify-between items-center px-1">
                  <span className="font-sans font-semibold text-xl md:text-2xl tracking-[0.15em]">TOTAL</span>
                  <span className="font-sans font-semibold text-2xl md:text-3xl tracking-[0.1em]">${Number(order.total).toFixed(2)}</span>
                </div>
              </div>
              <p className="text-xs font-serif mt-3 text-center">
                Payment: {order.paymentStatus === "paid" ? "Paid by card" : order.paymentStatus === "test_paid" ? "Test payment (demo)" : "Not paid yet"}
              </p>
            </section>

            {order.deliveryMethod === "delivery" && !unpaid && !cancelled && (
              <Link
                href={`/track?id=${order.id}&token=${token}`}
                className="mt-5 w-full max-w-[370px] h-[55px] bg-black text-white font-montserrat text-lg tracking-[0.1em] flex items-center justify-center gap-3 hover:bg-choco transition-colors"
              >
                TRACK ON DOORDASH <PiArrowUpRight />
              </Link>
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
  const n = Number(value);
  return (
    <div className="flex justify-between">
      <dt>{label}</dt>
      <dd>{n < 0 ? `-$${Math.abs(n).toFixed(2)}` : `$${n.toFixed(2)}`}</dd>
    </div>
  );
}
