"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { money } from "@/lib/adminData";
import { useWholesaleCatalog, useWholesaleOrders } from "@/lib/wholesale";
import { PiFunnelSimple, PiMinus, PiPlus, PiCheck } from "react-icons/pi";

const categories = [
  { label: "All products", match: () => true },
  { label: "Bundles", match: (c: string) => c === "bundles" },
  { label: "Cake in a can", match: (c: string) => c === "cakes" },
  { label: "Espresso shots", match: (c: string) => c === "coffee" },
];
const flavours = ["fruity", "cookie", "chocolatey", "classic", "creamy"];
const title = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function WholesaleCatalog() {
  const { items, error } = useWholesaleCatalog();
  const { placeOrder } = useWholesaleOrders();
  const [cat, setCat] = useState(0);
  const [flav, setFlav] = useState<string[]>([]);
  const [qty, setQty] = useState<Record<number, number>>({});
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const shown = items.filter((p) => categories[cat].match(p.category) && (!flav.length || p.flavors.some((f) => flav.includes(f))));
  const lines = Object.entries(qty)
    .filter(([, q]) => q > 0)
    .map(([id, q]) => ({ productId: Number(id), quantity: q }));
  const units = lines.reduce((n, l) => n + l.quantity, 0);
  const total = lines.reduce((n, l) => n + l.quantity * (items.find((p) => p.id === l.productId)?.wholesale_price ?? 0), 0);
  const belowMin = lines.filter((l) => l.quantity < (items.find((p) => p.id === l.productId)?.wholesale_min_qty ?? 0));

  async function submit() {
    setBusy(true);
    const { order, error: err } = await placeOrder(lines);
    setBusy(false);
    if (err) return setMsg(err);
    setQty({});
    setMsg(`Order #${order!.orderNumber} placed ✓`);
  }

  return (
    <>
      <h1 className="font-sans font-semibold text-2xl md:text-[26px] tracking-[0.18em] uppercase text-adm-title">Shop all</h1>
      <p className="font-serif italic text-base md:text-lg text-adm-muted mt-1">Partner pricing on every product</p>
      {error && <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-500 text-sm">{error}</p>}
      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[210px_minmax(0,1fr)] gap-6 mt-8">
        <aside className="bg-adm-surface border border-adm-line rounded-xl p-4 h-fit lg:sticky lg:top-24 text-sm">
          <h2 className="flex items-center gap-2 font-sans font-semibold text-sm tracking-[0.15em] uppercase text-adm-title"><PiFunnelSimple aria-hidden="true" /> Filters</h2>
          <p className="text-[11px] uppercase tracking-[0.15em] text-adm-muted mt-4 px-2">Category</p>
          <ul className="mt-1 space-y-0.5">
            {categories.map((c, i) => (
              <li key={c.label}>
                <button
                  onClick={() => setCat(i)}
                  aria-pressed={cat === i}
                  className={`w-full flex justify-between items-center h-9 px-2 rounded-lg transition-colors ${cat === i ? "bg-cookie/15 text-adm-accent" : "hover:bg-adm-raised"}`}
                >
                  {c.label}
                  <span className={`min-w-6 h-6 px-1.5 rounded-full text-xs flex items-center justify-center ${cat === i ? "bg-cookie text-black" : "bg-adm-raised text-adm-muted"}`}>
                    {items.filter((p) => c.match(p.category)).length}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="text-[11px] uppercase tracking-[0.15em] text-adm-muted mt-5 px-2">Flavour</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {flavours.map((f) => {
              const on = flav.includes(f);
              return (
                <button
                  key={f}
                  onClick={() => setFlav((v) => (v.includes(f) ? v.filter((x) => x !== f) : [...v, f]))}
                  aria-pressed={on}
                  className={`inline-flex items-center gap-1 h-8 px-3 rounded-full border text-xs transition-all active:scale-95 ${
                    on ? "bg-cookie text-black border-cookie" : "border-adm-line-strong text-adm-muted hover:border-cookie/50 hover:text-adm-fg"
                  }`}
                >
                  {on && <PiCheck aria-hidden="true" />}
                  {title(f)}
                </button>
              );
            })}
          </div>
        </aside>

        <div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {shown.map((p) => (
              <article
                key={p.id}
                className={`group bg-adm-surface rounded-xl border overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-22px_rgba(201,142,85,0.6)] ${
                  (qty[p.id] ?? 0) > 0 ? "border-cookie/70" : "border-adm-line hover:border-cookie/40"
                }`}
              >
                <div className="relative aspect-square overflow-hidden bg-adm-raised">
                  <Image src={p.image_url} alt={p.name} fill sizes="(max-width: 640px) 100vw, 300px" className="object-cover transition-transform duration-700 ease-out group-hover:scale-110" />
                  {p.price > p.wholesale_price && (
                    <span className="absolute top-3 left-3 rounded-full bg-cookie text-black px-2.5 py-1 text-[11px] font-semibold">
                      Save {Math.round((1 - p.wholesale_price / p.price) * 100)}%
                    </span>
                  )}
                  {(qty[p.id] ?? 0) > 0 && (
                    <span className="absolute top-3 right-3 rounded-full bg-[#1c1c1c]/80 text-[#f7e5ce] px-2.5 py-1 text-[11px] font-semibold backdrop-blur">{qty[p.id]} in order</span>
                  )}
                </div>
                <div className="p-4 flex flex-col flex-1">
                  <h2 className="font-sans font-semibold tracking-[0.1em] text-adm-title">{p.name}</h2>
                  <p className="font-serif text-xs text-adm-muted mt-1 flex-1">{p.description}</p>
                  <div className="flex justify-between items-end mt-4 gap-2">
                    <p className="leading-tight">
                      <span className="font-sans font-semibold text-lg text-adm-accent">{money(p.wholesale_price)}</span>
                      <br />
                      <span className="text-[11px] text-adm-muted">
                        <span className="line-through">{money(p.price)}</span> · min {p.wholesale_min_qty}
                      </span>
                    </p>
                    <div className="inline-flex items-center rounded-lg border border-adm-line-strong overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setQty({ ...qty, [p.id]: Math.max(0, (qty[p.id] ?? 0) - p.wholesale_min_qty) })}
                        aria-label={`Fewer ${p.name}`}
                        className="size-8 flex items-center justify-center text-adm-muted hover:bg-cookie/15 hover:text-adm-accent transition-colors"
                      >
                        <PiMinus />
                      </button>
                      <input
                        type="number"
                        min={0}
                        step={p.wholesale_min_qty}
                        value={qty[p.id] ?? 0}
                        onChange={(e) => setQty({ ...qty, [p.id]: Math.max(0, Number(e.target.value)) })}
                        aria-label={`Units of ${p.name}`}
                        className="w-14 h-8 bg-transparent text-center text-sm tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                      />
                      <button
                        type="button"
                        onClick={() => setQty({ ...qty, [p.id]: (qty[p.id] ?? 0) + p.wholesale_min_qty })}
                        aria-label={`More ${p.name}`}
                        className="size-8 flex items-center justify-center text-adm-muted hover:bg-cookie/15 hover:text-adm-accent transition-colors"
                      >
                        <PiPlus />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div
            className={`sticky bottom-4 mt-8 rounded-xl border bg-adm-surface/95 backdrop-blur shadow-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-sm transition-colors ${
              units ? "border-cookie/60" : "border-adm-line"
            }`}
          >
            <span>
              <span className="tabular-nums">{units}</span> units · <span className="text-adm-accent font-semibold tabular-nums">{money(total)}</span>{" "}
              <span className="text-adm-muted">before tax</span>
            </span>
            {belowMin.length > 0 && <span className="text-red-500 text-xs">Some items are below their minimum.</span>}
            {msg && (
              <span className="text-adm-accent text-xs">
                {msg}{" "}
                <Link href="/wholesale/orders" className="underline">
                  View orders
                </Link>
              </span>
            )}
            <button
              disabled={!units || belowMin.length > 0 || busy}
              onClick={submit}
              className="bg-cookie text-black font-medium rounded-md px-6 h-10 hover:bg-cream transition-colors disabled:opacity-40"
            >
              {busy ? "Placing…" : "Place wholesale order"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
