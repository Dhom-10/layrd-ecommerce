"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { money } from "@/lib/adminData";
import { useWholesaleCatalog, useWholesaleOrders } from "@/lib/wholesale";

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
      <h1 className="text-gold text-3xl tracking-[0.1em]">Shop all</h1>
      {error && <p className="text-red-400 mt-4">{error}</p>}
      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[175px_1fr] gap-10 mt-6">
        <aside className="bg-[#3f3f3f] border border-gold/70 rounded-sm p-5 h-fit text-xs">
          <h2 className="text-lg">Filters</h2>
          <p className="text-gold mt-4">CATEGORY</p>
          <ul className="mt-2 space-y-2 pl-2">
            {categories.map((c, i) => (
              <li key={c.label}>
                <button onClick={() => setCat(i)} className={cat === i ? "text-gold underline" : ""}>
                  {c.label}
                </button>
              </li>
            ))}
          </ul>
          <p className="text-gold mt-6">FLAVOUR</p>
          <ul className="mt-3 space-y-3 pl-2 text-sm">
            {flavours.map((f) => (
              <li key={f}>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={flav.includes(f)}
                    onChange={() => setFlav((v) => (v.includes(f) ? v.filter((x) => x !== f) : [...v, f]))}
                    className="accent-[#d4af37] size-4"
                  />
                  {title(f)}
                </label>
              </li>
            ))}
          </ul>
        </aside>

        <div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {shown.map((p) => (
              <article key={p.id} className="bg-white text-black rounded-lg border-2 border-gold overflow-hidden flex flex-col">
                <div className="relative aspect-square">
                  <Image src={p.image_url} alt={p.name} fill sizes="(max-width: 640px) 100vw, 300px" className="object-cover" />
                </div>
                <div className="p-4 flex flex-col flex-1">
                  <h2 className="tracking-[0.1em]">{p.name}</h2>
                  <p className="text-[11px] mt-1 flex-1">{p.description}</p>
                  <div className="flex justify-between items-center mt-3 gap-2">
                    <p className="text-gold text-sm leading-tight">
                      {money(p.wholesale_price)}
                      <br />
                      <span className="text-[10px] text-black/50">
                        <span className="line-through">{money(p.price)}</span> · min {p.wholesale_min_qty}
                      </span>
                    </p>
                    <input
                      type="number"
                      min={0}
                      step={p.wholesale_min_qty}
                      value={qty[p.id] ?? 0}
                      onChange={(e) => setQty({ ...qty, [p.id]: Math.max(0, Number(e.target.value)) })}
                      aria-label={`Units of ${p.name}`}
                      className="w-24 h-8 bg-black text-white text-center text-sm"
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="sticky bottom-0 mt-8 bg-[#3f3f3f] border border-gold p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
            <span>
              {units} units · <span className="text-gold font-semibold">{money(total)}</span> before tax
            </span>
            {belowMin.length > 0 && <span className="text-red-300 text-xs">Some items are below their minimum.</span>}
            {msg && (
              <span className="text-gold text-xs">
                {msg}{" "}
                <Link href="/wholesale/orders" className="underline">
                  View orders
                </Link>
              </span>
            )}
            <button
              disabled={!units || belowMin.length > 0 || busy}
              onClick={submit}
              className="bg-gold text-black rounded-full px-6 h-10 disabled:opacity-40"
            >
              {busy ? "Placing…" : "Place wholesale order"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
