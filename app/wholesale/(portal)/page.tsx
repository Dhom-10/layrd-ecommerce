"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { wholesaleTiers, money } from "@/lib/adminData";
import { tierFor, useWholesaleCatalog, useWholesaleOrders } from "@/lib/wholesale";

const card = "bg-[#3f3f3f] border border-gold/70 rounded-sm p-6";
const field = "w-full h-10 bg-white/25 rounded-full px-5 text-sm outline-none placeholder:text-white/80";
const goldBtn = "bg-gold text-black text-sm rounded-full px-5 h-10 hover:bg-white transition-colors";

export default function WholesaleDashboard() {
  const { user } = useAuth();
  const { orders, placeOrder } = useWholesaleOrders();
  const { items: catalog } = useWholesaleCatalog();
  const [qty, setQty] = useState(200);
  const [flavour, setFlavour] = useState("Mixed");
  const [busy, setBusy] = useState(false);
  const cakes = catalog.filter((p) => p.category === "cakes");
  // "Mixed" splits the order evenly across the cake flavours
  const lines =
    flavour === "Mixed"
      ? cakes.map((p, i) => ({ productId: p.id, quantity: Math.floor(qty / cakes.length) + (i < qty % cakes.length ? 1 : 0) }))
      : catalog.filter((p) => p.name === flavour).map((p) => ({ productId: p.id, quantity: qty }));
  const estimate = lines.reduce((n, l) => n + l.quantity * (catalog.find((p) => p.id === l.productId)?.wholesale_price ?? 0), 0);
  const [quoteMsg, setQuoteMsg] = useState("");
  const [recurring, setRecurring] = useState(true);
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();
  const monthly = orders.filter((o) => o.date >= monthStart).reduce((n, o) => n + o.cans, 0);
  const current = tierFor(monthly);

  return (
    <>
      <h1 className="text-gold text-3xl md:text-[32px] tracking-[0.05em]">Welcome back, {user?.company ?? user?.name}</h1>
      <p className="text-sm mt-1">Your wholesale hub — pricing, catalogue and orders in one place.</p>

      <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-2 xl:grid-cols-3 gap-6 mt-10">
        <section className={card}>
          <h2 className="text-gold">Volume discounts</h2>
          <p className="text-xs">Applied to your monthly invoice · {monthly} cans ordered this month</p>
          <ul className="mt-6 space-y-5">
            {wholesaleTiers.map((t) => (
              <li
                key={t.tier}
                className={`h-10 bg-white/20 rounded-full px-4 flex justify-between items-center text-sm ${current?.tier === t.tier ? "text-gold ring-1 ring-gold" : ""}`}
              >
                <span>{t.tier}</span>
                <span>{t.min}+ cans</span>
                <span>{t.discount}% off</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={card}>
          <h2 className="text-gold">One-time bulk order</h2>
          <p className="text-xs">Minimum 50 cans per request</p>
          <form
            className="mt-6 space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              if (qty < 50) return setQuoteMsg("Minimum is 50 cans.");
              setBusy(true);
              const { order, error } = await placeOrder(lines.filter((l) => l.quantity > 0));
              setBusy(false);
              setQuoteMsg(error ?? `Order #${order!.orderNumber} placed: ${money(Number(order!.total))}. We'll confirm stock and send your invoice.`);
            }}
          >
            <label className="block">
              <span className="sr-only">Quantity</span>
              <input type="number" min={50} step={10} value={qty} onChange={(e) => setQty(Number(e.target.value))} className={field} aria-label="Quantity (cans)" />
            </label>
            <label className="block">
              <span className="sr-only">Flavour</span>
              <select value={flavour} onChange={(e) => setFlavour(e.target.value)} className={`${field} appearance-none`} aria-label="Flavour">
                {["Mixed", ...catalog.map((p) => p.name)].map((f) => (
                  <option key={f} className="text-black">
                    {f}
                  </option>
                ))}
              </select>
            </label>
            <p className="text-[11px] text-center">
              Estimated {money(estimate)} at partner pricing (before tax)
            </p>
            {quoteMsg && <p className="text-xs text-gold">{quoteMsg}</p>}
            <div className="flex justify-end">
              <button type="submit" disabled={busy} className={`${goldBtn} disabled:opacity-50`}>
                {busy ? "Placing…" : "Place bulk order"}
              </button>
            </div>
          </form>
        </section>

        <section className={card}>
          <h2 className="text-gold text-sm">Product catalog</h2>
          <p className="text-xs">Wholesale unit pricing</p>
          <ul className="mt-5 space-y-4 text-xs">
            {catalog.slice(0, 3).map((p) => (
              <li key={p.id} className="h-10 bg-white/20 rounded-full px-4 flex justify-between items-center">
                {p.name} <span className="text-gold">{money(p.wholesale_price)} / unit</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-end mt-6">
            <Link href="/wholesale/catalog" className={`${goldBtn} flex items-center`}>
              View full catalog
            </Link>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[1.5fr_1fr] gap-6 mt-8">
        <section className={card}>
          <h2 className="text-gold text-2xl md:text-3xl tracking-wider">Recurring order</h2>
          <p className="text-sm">Runs automatically at your tier pricing</p>
          <div className="mt-5 h-10 bg-white/20 rounded-full px-4 flex justify-between items-center text-sm">
            <span>Every 2 weeks · Tuesdays</span>
            <span className="flex items-center gap-4">
              <span className="text-gold hidden sm:inline">{recurring ? "Next: Tuesday" : "Paused"}</span>
              <button
                role="switch"
                aria-checked={recurring}
                aria-label="Recurring order active"
                onClick={() => setRecurring((r) => !r)}
                className={`w-10 h-6 rounded-full relative ${recurring ? "bg-gold" : "bg-white/30"}`}
              >
                <span className={`absolute top-1 size-4 rounded-full bg-white transition-all ${recurring ? "left-5" : "left-1"}`} />
              </button>
            </span>
          </div>
          <p className="text-sm mt-5">150 cans · Tiramisu, Strawberry, Espresso · Deliver to {user?.address || "your address"}</p>
          <div className="flex justify-end mt-6">
            <Link href="/wholesale/settings" className={`${goldBtn} flex items-center text-xs`}>
              Edit schedule
            </Link>
          </div>
        </section>

        <section className={card}>
          <h2 className="text-gold text-sm">Priority contact</h2>
          <p className="text-sm">Direct line to LÄYRD admin</p>
          <div className="flex items-center gap-4 mt-5">
            <span className="size-10 rounded-full bg-black text-white flex items-center justify-center text-xl">A</span>
            <div>
              <p className="text-gold text-xl">LÄYRD Team</p>
              <p className="text-xs">Owner · replies within 2h</p>
            </div>
          </div>
          <form
            className="mt-5"
            onSubmit={(e) => {
              e.preventDefault();
              if (!message.trim()) return;
              setSent(true);
              setMessage("");
            }}
          >
            <input value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Message admin" aria-label="Message admin" className={field} />
            {sent && <p className="text-xs text-gold mt-2">Message sent ✓</p>}
            <div className="flex justify-end mt-5">
              <button type="submit" className={`${goldBtn} px-10`}>
                SEND
              </button>
            </div>
          </form>
        </section>
      </div>
    </>
  );
}
