"use client";

import { useState } from "react";
import Link from "next/link";
import { PiPercent, PiPackage, PiStorefront, PiArrowsClockwise, PiChatCircleText, PiArrowRight } from "react-icons/pi";
import { useAuth } from "@/context/AuthContext";
import { Switch } from "@/app/admin/(panel)/ui";
import { wholesaleTiers, money } from "@/lib/adminData";
import { tierFor, useWholesaleCatalog, useWholesaleOrders } from "@/lib/wholesale";

const card = "bg-adm-surface border border-adm-line rounded-xl p-6 transition-all duration-300 hover:border-cookie/40 hover:shadow-[0_12px_30px_-18px_rgba(201,142,85,0.5)]";
const field = "w-full h-10 bg-adm-bg border border-adm-line-strong rounded-md px-3 text-sm text-adm-fg outline-none placeholder:text-adm-muted focus:border-cookie focus:ring-2 focus:ring-cookie/25 transition-colors";
const goldBtn = "group bg-cookie text-black text-sm font-medium rounded-md px-5 h-10 hover:bg-cream transition-colors";
const cardTitle = "flex items-center gap-2 font-sans font-semibold text-sm tracking-[0.15em] uppercase text-adm-title";
const iconChip = "size-8 rounded-lg bg-cookie/15 text-adm-accent flex items-center justify-center text-lg";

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
      <h1 className="font-sans font-semibold text-2xl md:text-[26px] tracking-[0.18em] uppercase text-adm-title">Welcome back, {user?.company ?? user?.name}</h1>
      <p className="font-serif italic text-base md:text-lg text-adm-muted mt-1">Your wholesale hub — pricing, catalogue and orders in one place.</p>

      <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-2 xl:grid-cols-3 gap-6 mt-8">
        <section className={card}>
          <h2 className={cardTitle}><span className={iconChip} aria-hidden="true"><PiPercent /></span>Volume discounts</h2>
          <p className="text-xs text-adm-muted mt-2">Applied to your monthly invoice · {monthly} cans ordered this month</p>
          <ul className="mt-5 space-y-2.5">
            {wholesaleTiers.map((t) => (
              <li
                key={t.tier}
                className={`h-11 rounded-lg px-4 flex justify-between items-center text-sm transition-colors ${current?.tier === t.tier ? "bg-cookie/15 text-adm-accent ring-1 ring-cookie/60 font-medium" : "bg-adm-raised/60"}`}
              >
                <span>{t.tier}</span>
                <span>{t.min}+ cans</span>
                <span>{t.discount}% off</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={card}>
          <h2 className={cardTitle}><span className={iconChip} aria-hidden="true"><PiPackage /></span>One-time bulk order</h2>
          <p className="text-xs text-adm-muted mt-2">Minimum 50 cans per request</p>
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
              <select value={flavour} onChange={(e) => setFlavour(e.target.value)} className={field} aria-label="Flavour">
                {["Mixed", ...catalog.map((p) => p.name)].map((f) => (
                  <option key={f}>
                    {f}
                  </option>
                ))}
              </select>
            </label>
            <div className="rounded-lg bg-cookie/10 border border-dashed border-cookie/40 px-3 py-2 flex justify-between items-center">
              <span className="text-[11px] text-adm-muted">Estimate at partner pricing (before tax)</span>
              <span key={estimate} className="store-toast font-sans font-semibold text-adm-accent tabular-nums">{money(estimate)}</span>
            </div>
            {quoteMsg && <p className="rounded-lg bg-cookie/10 px-3 py-2 text-xs text-adm-accent">{quoteMsg}</p>}
            <div className="flex justify-end">
              <button type="submit" disabled={busy} className={`${goldBtn} disabled:opacity-50`}>
                {busy ? "Placing…" : "Place bulk order"}
              </button>
            </div>
          </form>
        </section>

        <section className={card}>
          <h2 className={cardTitle}><span className={iconChip} aria-hidden="true"><PiStorefront /></span>Product catalog</h2>
          <p className="text-xs text-adm-muted mt-2">Wholesale unit pricing</p>
          <ul className="mt-5 space-y-4 text-xs">
            {catalog.slice(0, 3).map((p) => (
              <li key={p.id} className="h-11 bg-adm-raised/60 rounded-lg px-4 flex justify-between items-center hover:bg-adm-raised transition-colors">
                {p.name} <span className="text-adm-accent font-medium">{money(p.wholesale_price)} / unit</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-end mt-6">
            <Link href="/wholesale/catalog" className={`${goldBtn} flex items-center gap-2`}>
              View full catalog <PiArrowRight className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[1.5fr_1fr] gap-6 mt-8">
        <section className={card}>
          <h2 className={cardTitle}><span className={iconChip} aria-hidden="true"><PiArrowsClockwise /></span>Recurring order</h2>
          <p className="text-sm text-adm-muted mt-2">Runs automatically at your tier pricing</p>
          <div className="mt-5 h-12 bg-adm-raised/60 rounded-lg px-4 flex justify-between items-center text-sm">
            <span>Every 2 weeks · Tuesdays</span>
            <span className="flex items-center gap-4">
              <span className={`hidden sm:inline ${recurring ? "text-adm-accent" : "text-adm-muted"}`}>{recurring ? "Next: Tuesday" : "Paused"}</span>
              <Switch on={recurring} onChange={setRecurring} label="Recurring order active" />
            </span>
          </div>
          <p className="text-sm mt-5 text-adm-fg/85">150 cans · Tiramisu, Strawberry, Espresso · Deliver to {user?.address || "your address"}</p>
          <div className="flex justify-end mt-6">
            <Link href="/wholesale/settings" className={`${goldBtn} flex items-center text-xs`}>
              Edit schedule
            </Link>
          </div>
        </section>

        <section className={card}>
          <h2 className={cardTitle}><span className={iconChip} aria-hidden="true"><PiChatCircleText /></span>Priority contact</h2>
          <p className="text-sm text-adm-muted mt-2">Direct line to LÄYRD admin</p>
          <div className="flex items-center gap-4 mt-5">
            <span className="size-11 rounded-full bg-cookie text-black font-sans font-semibold flex items-center justify-center text-xl">L</span>
            <div>
              <p className="font-sans font-semibold text-adm-title">LÄYRD Team</p>
              <p className="text-xs text-adm-muted flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-green-500 animate-pulse" aria-hidden="true" />Owner · replies within 2h</p>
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
            {sent && <p className="text-xs text-green-500 mt-2">Message sent ✓</p>}
            <div className="flex justify-end mt-5">
              <button type="submit" className={`${goldBtn} px-8`}>
                Send
              </button>
            </div>
          </form>
        </section>
      </div>
    </>
  );
}
