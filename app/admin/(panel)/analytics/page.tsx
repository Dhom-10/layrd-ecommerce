"use client";

import { useState } from "react";
import Image from "next/image";
import { PiMoney, PiTote, PiForkKnife, PiStorefront } from "react-icons/pi";
import { money } from "@/lib/adminData";
import { useAdmin } from "@/context/AdminContext";
import { peakHour, productSales, revenue, weekChange } from "@/lib/adminStats";
import { PageTitle, Panel, Pill, StatCard, Td, Th } from "../ui";
import MonthlyProfit from "./MonthlyProfit";
import RevenueTrends from "./RevenueTrends";

const COLORS = ["#c084fc", "#2563eb", "#fb923c", "#22c55e"];

function Donut({ bestSelling, active, onHover }: { bestSelling: { name: string; share: number; color: string }[]; active: number | null; onHover: (i: number | null) => void }) {
  const r = 40, c = 2 * Math.PI * r;
  // Where each slice starts = sum of the slices before it
  const offsets = bestSelling.map((_, i) => bestSelling.slice(0, i).reduce((n, s) => n + (s.share / 100) * c, 0));
  const shown = active !== null ? bestSelling[active] : null;
  return (
    <div className="relative w-40 h-40 mx-auto">
      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90" role="img" aria-label="Best selling products share" onMouseLeave={() => onHover(null)}>
        {bestSelling.map((s, i) => {
          const dash = (s.share / 100) * c;
          return (
            <circle
              key={s.name}
              cx="50"
              cy="50"
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth={active === i ? 20 : 16}
              strokeDasharray={`${dash} ${c - dash}`}
              strokeDashoffset={-offsets[i]}
              className={`cursor-pointer transition-all duration-300 ${active !== null && active !== i ? "opacity-30" : ""}`}
              onMouseEnter={() => onHover(i)}
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-8">
        <span className="font-sans font-semibold text-2xl tabular-nums">{shown ? `${shown.share}%` : "100%"}</span>
        <span className="font-montserrat text-[10px] text-adm-muted leading-tight line-clamp-2">{shown ? shown.name : "of units"}</span>
      </div>
    </div>
  );
}

export default function AdminAnalyticsPage() {
  const [activeSlice, setActiveSlice] = useState<number | null>(null);
  const { orders, products, loading } = useAdmin();
  const sales = productSales(orders, products);
  const totalUnits = sales.reduce((n, s) => n + s.units, 0) || 1;
  const top3 = sales.slice(0, 3);
  const others = sales.slice(3).reduce((acc, s) => ({ units: acc.units + s.units, revenue: acc.revenue + s.revenue }), { units: 0, revenue: 0 });
  const bestSelling = [
    ...top3.map((s, i) => ({ name: s.product.name, units: s.units, revenue: s.revenue, share: Math.round((s.units / totalUnits) * 100), color: COLORS[i] })),
    { name: "Others", units: others.units, revenue: others.revenue, share: Math.round((others.units / totalUnits) * 100), color: COLORS[3] },
  ].filter((b) => b.units > 0);
  const cakes = sales.filter((s) => s.product.category !== "Coffee" && s.product.category !== "Bundles").reduce((n, s) => n + s.units, 0);
  const coffee = sales.filter((s) => s.product.category === "Coffee").reduce((n, s) => n + s.units, 0);
  const top = sales[0];
  const rows = sales.filter((s) => s.units > 0).slice(0, 8);

  return (
    <>
      <PageTitle title="Analytics" subtitle="Performance and statistics for key metrics across all channels" />
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6">
        <StatCard
          label="Revenue"
          value={money(revenue(orders))}
          change={weekChange(orders, revenue)}
          icon={<PiMoney />}
          onClick={() => document.getElementById("revenue-trends")?.scrollIntoView({ behavior: "smooth" })}
        />
        <StatCard label="Sales by type" value={`${cakes} cakes · ${coffee} coffee`} icon={<PiTote />} note="See products" href="/admin/products" />
        <StatCard
          label="Most units sold"
          value={top && top.units ? `${top.product.name} · ${top.units}` : "—"}
          icon={<PiForkKnife />}
          note={top && top.units ? "Open product" : undefined}
          href={top && top.units ? `/admin/products/${top.product.productID}` : undefined}
        />
        <StatCard label="Peak order time" value={peakHour(orders)} icon={<PiStorefront />} note="See orders" href="/admin/orders" />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_280px] gap-6 mt-6">
        <RevenueTrends orders={orders} loading={loading} />
        <Panel className="p-5">
          <h2 className="font-sans font-semibold text-lg tracking-[0.15em] uppercase text-adm-title mb-4">Best selling</h2>
          {bestSelling.length ? <Donut bestSelling={bestSelling} active={activeSlice} onHover={setActiveSlice} /> : <p className="font-serif text-sm italic">No sales yet.</p>}
          <ul className="mt-5 space-y-1" onMouseLeave={() => setActiveSlice(null)}>
            {bestSelling.map((s, i) => (
              <li
                key={s.name}
                onMouseEnter={() => setActiveSlice(i)}
                className={`flex justify-between text-xs font-serif rounded-lg p-2 transition-colors cursor-default ${activeSlice === i ? "bg-adm-raised" : ""} ${activeSlice !== null && activeSlice !== i ? "opacity-50" : ""}`}
              >
                <span className="flex gap-2">
                  <span className="size-3 rounded-full mt-0.5 shrink-0" style={{ background: s.color }} />
                  <span>
                    {s.name}
                    <br />
                    {s.units} units sold
                    <br />
                    <span className="text-green-500">{money(s.revenue)}</span>
                  </span>
                </span>
                <span>{s.share}%</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <MonthlyProfit orders={orders} />

      <Panel className="relative mt-8 overflow-x-auto">
        <table className="w-full">
          <thead className="bg-adm-raised/50 border-b border-adm-line">
            <tr>
              <Th>Name</Th>
              <Th>Category</Th>
              <Th>Units Sold</Th>
              <Th>Revenue</Th>
              <Th>Share</Th>
              <Th>Inventory</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ product: p, units, revenue: rev }, i) => (
              <tr key={p.productID} className={`hover:bg-adm-raised/60 transition-colors ${i ? "border-t border-adm-line" : ""}`}>
                <Td>
                  <span className="flex items-center gap-3 font-montserrat tracking-wider">
                    <Image src={p.imageUrl} alt="" width={40} height={40} className="w-10 h-10 object-cover rounded" />
                    {p.name}
                  </span>
                </Td>
                <Td>{p.category === "Coffee" ? "Coffee" : p.category === "Bundles" ? "Bundle" : "Cake"}</Td>
                <Td>{units}</Td>
                <Td>{money(rev)}</Td>
                <Td className="text-cookie">{Math.round((units / totalUnits) * 100)}% of units</Td>
                <Td>
                  <Pill tone={p.stock === 0 ? "danger" : p.stock <= 20 ? "warning" : "neutral"}>{p.stock} in stock</Pill>
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </>
  );
}
