"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { PiArrowUpRight, PiCheck, PiStorefront, PiMoped, PiHouse, PiReceipt } from "react-icons/pi";
import Header from "@/app/components/Header";
import Footer from "@/app/components/footer";
import PageBanner from "@/app/components/PageBanner";

interface Delivery {
  mode: "doordash" | "simulation";
  status: string;
  trackingUrl?: string;
  dasherName?: string;
  pickupEta?: string;
  dropoffEta?: string;
  error?: string;
}

const steps = [
  { key: "confirmed", label: "Order confirmed", icon: PiReceipt, matches: ["created", "confirmed"] },
  { key: "pickup", label: "Dasher heading to LÄYRD", icon: PiStorefront, matches: ["enroute_to_pickup", "arrived_at_pickup"] },
  { key: "onway", label: "On the way to you", icon: PiMoped, matches: ["picked_up", "enroute_to_dropoff", "arrived_at_dropoff"] },
  { key: "delivered", label: "Delivered", icon: PiHouse, matches: ["delivered"] },
];

const time = (iso?: string) => (iso ? new Date(iso).toLocaleTimeString("en-CA", { hour: "numeric", minute: "2-digit" }) : "—");

export default function TrackPage({ searchParams }: { searchParams: Promise<{ id?: string; token?: string }> }) {
  const { id, token } = use(searchParams);
  const [delivery, setDelivery] = useState<Delivery | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const res = await fetch(`/api/delivery?id=${id}&token=${token}`, { cache: "no-store" });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) setError(body.error ?? "Couldn't load tracking.");
    else setDelivery(body);
  }, [id, token]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- poll the delivery status
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, [load]);

  const current = delivery ? steps.findIndex((s) => s.matches.includes(delivery.status)) : -1;
  const cancelled = delivery?.status === "cancelled";

  return (
    <>
      <Header />
      <PageBanner parent={{ label: "RECEIPT", href: `/order-confirmation?id=${id}&token=${token}` }} title="TRACK DELIVERY" />

      <main className="flex-1 px-5 py-12 md:py-20 flex flex-col items-center">
        {error && <p className="heading-italic text-xl text-center">{error}</p>}
        {!error && !delivery && <p className="font-serif italic">Checking with DoorDash…</p>}

        {delivery && (
          <div className="w-full max-w-[560px]">
            <p className="title text-sm text-choco text-center">Powered by DoorDash</p>
            <h1 className="font-sans font-bold text-3xl md:text-4xl tracking-[0.08em] text-center mt-2">
              {cancelled ? "DELIVERY CANCELLED" : delivery.status === "delivered" ? "ENJOY YOUR TREATS!" : "YOUR ORDER IS ON ITS WAY"}
            </h1>
            <p className="font-serif text-center mt-3">
              Estimated arrival <strong>{time(delivery.dropoffEta)}</strong>
              {delivery.dasherName && <> · Dasher: {delivery.dasherName}</>}
            </p>

            {delivery.error && (
              <p className="mt-6 text-sm font-serif bg-white/60 border border-red-300 text-red-800 p-3">
                DoorDash couldn&apos;t book the Dasher yet: {delivery.error}. Our team has been notified and will arrange your delivery.
              </p>
            )}

            <ol className="mt-10 space-y-0">
              {steps.map((s, i) => {
                const done = i < current || delivery.status === "delivered";
                const active = i === current && delivery.status !== "delivered";
                const Icon = s.icon;
                return (
                  <li key={s.key} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <span
                        className={`size-11 rounded-full flex items-center justify-center text-xl border-2 ${
                          done ? "bg-choco border-choco text-white" : active ? "border-choco text-choco bg-white animate-pulse" : "border-black/20 text-black/30"
                        }`}
                      >
                        {done ? <PiCheck /> : <Icon />}
                      </span>
                      {i < steps.length - 1 && <span className={`w-0.5 h-10 ${done ? "bg-choco" : "bg-black/15"}`} />}
                    </div>
                    <p className={`pt-2.5 font-serif ${active ? "font-semibold" : done ? "" : "text-black/40"}`}>{s.label}</p>
                  </li>
                );
              })}
            </ol>

            {delivery.trackingUrl && (
              <a
                href={delivery.trackingUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-10 w-full h-[55px] bg-black text-white font-montserrat text-lg tracking-[0.1em] flex items-center justify-center gap-3 hover:bg-choco transition-colors"
              >
                LIVE MAP ON DOORDASH <PiArrowUpRight />
              </a>
            )}
            {delivery.mode === "simulation" && (
              <p className="text-xs text-center font-serif mt-6 text-black/60">
                Demo mode: this delivery is simulated. Add DoorDash keys to book real (sandbox) Dashers.
              </p>
            )}
            <Link href="/products" className="block text-center underline font-serif italic mt-8">
              Back to the shop
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
