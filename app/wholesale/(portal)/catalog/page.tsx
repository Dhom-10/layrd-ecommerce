"use client";

import { useState } from "react";
import Image from "next/image";
import { products } from "@/lib/data";
import { FlavorProfile } from "@/types/models";
import { money } from "@/lib/adminData";
import { useWholesaleOrders, tierFor } from "@/lib/wholesale";

const categories = [
  { label: "All products", match: () => true },
  { label: "Bundles", match: (c: string) => c === "Bundles" },
  { label: "Cake in a can", match: (c: string) => c === "Cakes" || c === "Limited" },
  { label: "Espresso shots", match: (c: string) => c === "Coffee" },
];
const flavours: FlavorProfile[] = ["Fruity", "Cookie", "Chocolatey", "Classic", "Creamy"];
const WHOLESALE_RATE = 0.4; // wholesale unit price = 40% of retail

export default function WholesaleCatalog() {
  const { addOrder } = useWholesaleOrders();
  const [cat, setCat] = useState(0);
  const [flav, setFlav] = useState<FlavorProfile[]>([]);
  const [qty, setQty] = useState<Record<number, number>>({});
  const [msg, setMsg] = useState("");

  const shown = products.filter((p) => categories[cat].match(p.category) && (!flav.length || p.flavors.some((f) => flav.includes(f))));
  const cans = Object.values(qty).reduce((n, q) => n + q, 0);
  const subtotal = products.reduce((n, p) => n + (qty[p.productID] ?? 0) * p.price * WHOLESALE_RATE, 0);
  const discount = tierFor(cans)?.discount ?? 0;
  const total = subtotal * (1 - discount / 100);

  return (
    <>
      <h1 className="text-gold text-3xl tracking-[0.1em]">Shop all</h1>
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
                  {f}
                </label>
              </li>
            ))}
          </ul>
        </aside>

        <div>
          <div className="grid grid-cols-[minmax(0,1fr)] sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {shown.map((p) => (
              <article key={p.productID} className="bg-white text-black rounded-lg border-2 border-gold overflow-hidden flex flex-col">
                <div className="relative aspect-[190/190]">
                  <Image src={p.imageUrl} alt={p.name} fill sizes="(max-width: 640px) 100vw, 300px" className="object-cover" />
                </div>
                <div className="p-4 flex flex-col flex-1">
                  <h2 className="tracking-[0.1em]">{p.name}</h2>
                  <p className="text-[11px] mt-1 flex-1">{p.description}</p>
                  <div className="flex justify-between items-center mt-3">
                    <p className="text-gold text-sm leading-tight">
                      {money(p.price * WHOLESALE_RATE)}
                      <br />
                      <span className="text-[10px] text-black/50 line-through">{money(p.price)} retail</span>
                    </p>
                    <input
                      type="number"
                      min={0}
                      step={10}
                      value={qty[p.productID] ?? 0}
                      onChange={(e) => setQty({ ...qty, [p.productID]: Math.max(0, Number(e.target.value)) })}
                      aria-label={`Cans of ${p.name}`}
                      className="w-24 h-8 bg-black text-white text-center text-sm"
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="sticky bottom-0 mt-8 bg-[#3f3f3f] border border-gold p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
            <span>
              {cans} cans · {discount ? `${discount}% tier discount · ` : ""}
              <span className="text-gold font-semibold">{money(total)}</span>
            </span>
            {msg && <span className="text-gold text-xs">{msg}</span>}
            <button
              disabled={cans < 50}
              onClick={() => {
                const o = addOrder({ cans, total, recurring: false });
                setQty({});
                setMsg(`Order ${o.id} placed ✓`);
              }}
              className="bg-gold text-black rounded-full px-6 h-10 disabled:opacity-40"
            >
              {cans < 50 ? "Minimum 50 cans" : "Place wholesale order"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
