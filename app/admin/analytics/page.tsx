"use client";

import { useState } from "react";
import Image from "next/image";
import { PiMoney, PiTote, PiForkKnife, PiStorefront } from "react-icons/pi";
import { bestSelling, money, revenueSeries } from "@/lib/adminData";
import { products } from "@/lib/data";
import { PageTitle, Panel, Pill, StatCard, Td, Th } from "../ui";

type Range = keyof typeof revenueSeries;

function RevenueChart({ data }: { data: { label: string; value: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 640, H = 260, P = 48;
  const max = Math.max(...data.map((d) => d.value)) * 1.15;
  const x = (i: number) => P + (i * (W - P - 10)) / (data.length - 1);
  const y = (v: number) => H - 30 - (v / max) * (H - 50);
  const path = data.map((d, i) => `${i ? "L" : "M"}${x(i)},${y(d.value)}`).join(" ");
  const ticks = [0.25, 0.5, 0.75, 1].map((t) => Math.round((max * t) / 100) * 100);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto bg-[#1c1c1c]" role="img" aria-label="Revenue trend chart">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={P} x2={W - 10} y1={y(t)} y2={y(t)} stroke="#ffffff22" />
          <text x={P - 6} y={y(t) + 4} textAnchor="end" fontSize="10" fill="#ffffffaa">
            ${t.toLocaleString()}
          </text>
        </g>
      ))}
      <path d={path} fill="none" stroke="#d4af37" strokeWidth="6" strokeOpacity="0.25" />
      <path d={path} fill="none" stroke="#d4af37" strokeWidth="3" strokeLinejoin="round" />
      {data.map((d, i) => (
        <g key={d.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
          <rect x={x(i) - 20} y={0} width={40} height={H} fill="transparent" />
          <circle cx={x(i)} cy={y(d.value)} r={hover === i ? 6 : 3} fill="#d4af37" />
          <text x={x(i)} y={H - 10} textAnchor="middle" fontSize="10" fill="#ffffffaa">
            {d.label}
          </text>
        </g>
      ))}
      {hover !== null && (
        <g>
          <rect x={Math.min(x(hover) - 40, W - 90)} y={y(data[hover].value) - 42} width={80} height={30} fill="#000" stroke="#ffffff55" />
          <text x={Math.min(x(hover), W - 50)} y={y(data[hover].value) - 22} textAnchor="middle" fontSize="11" fill="#fff">
            {money(data[hover].value)}
          </text>
        </g>
      )}
    </svg>
  );
}

function Donut() {
  const r = 40, c = 2 * Math.PI * r;
  // Where each slice starts = sum of the slices before it
  const offsets = bestSelling.map((_, i) => bestSelling.slice(0, i).reduce((n, s) => n + (s.share / 100) * c, 0));
  return (
    <svg viewBox="0 0 100 100" className="w-36 h-36 mx-auto -rotate-90" role="img" aria-label="Best selling products share">
      {bestSelling.map((s, i) => {
        const dash = (s.share / 100) * c;
        return (
          <circle key={s.name} cx="50" cy="50" r={r} fill="none" stroke={s.color} strokeWidth="16" strokeDasharray={`${dash} ${c - dash}`} strokeDashoffset={-offsets[i]} />
        );
      })}
    </svg>
  );
}

export default function AdminAnalyticsPage() {
  const [range, setRange] = useState<Range>("Daily");
  const top = [4, 2, 7].map((id) => products.find((p) => p.productID === id)!);
  const rows = [
    { units: 300, revenue: 5000, growth: 9 },
    { units: 300, revenue: 800, growth: 12.2 },
    { units: 150, revenue: 5000, growth: 7.3 },
  ];

  return (
    <>
      <PageTitle title="Analytics" subtitle="Performance and statistics for key metrics across all channels" />
      <div className="grid grid-cols-[minmax(0,1fr)] sm:grid-cols-2 xl:grid-cols-4 gap-5 md:gap-8">
        <StatCard label="Revenue" value="$4,655.00" change={6.98} icon={<PiMoney />} />
        <StatCard label="Sales by type" value="153 cakes · 256 coffee" change={5.56} icon={<PiTote />} />
        <StatCard label="Most units sold" value="Fruit Salad · 125" change={0} icon={<PiForkKnife />} />
        <StatCard label="Peak sale times" value="1:00 PM" icon={<PiStorefront />} />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] xl:grid-cols-[1fr_250px] gap-6 mt-8">
        <Panel className="p-5">
          <div className="flex flex-wrap justify-between gap-3 mb-4">
            <div>
              <h2 className="font-sans font-semibold text-xl tracking-[0.15em] uppercase">Revenue Trends</h2>
              <p className="font-montserrat text-xs text-white/60">Gross sales across all product lines</p>
            </div>
            <div className="bg-[#2a2a2a] rounded-lg p-1 flex text-xs font-sans tracking-wider">
              {(Object.keys(revenueSeries) as Range[]).map((r) => (
                <button key={r} onClick={() => setRange(r)} className={`px-3 py-1 rounded ${range === r ? "bg-black text-cookie" : "text-cookie/80"}`}>
                  {r}
                </button>
              ))}
            </div>
          </div>
          <RevenueChart data={revenueSeries[range]} />
        </Panel>
        <Panel className="p-5">
          <h2 className="font-sans font-semibold text-lg tracking-[0.1em] mb-4">Best Selling</h2>
          <Donut />
          <ul className="mt-5 space-y-3">
            {bestSelling.map((s) => (
              <li key={s.name} className="flex justify-between text-xs font-serif">
                <span className="flex gap-2">
                  <span className="size-3 rounded-full mt-0.5 shrink-0" style={{ background: s.color }} />
                  <span>
                    {s.name}
                    <br />
                    {s.units} units sold
                    <br />
                    <span className="text-green-400">{money(s.revenue)}</span>
                  </span>
                </span>
                <span>{s.share}%</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel className="relative mt-8 overflow-x-auto">
        <table className="w-full">
          <thead className="bg-[#2a2a2a]">
            <tr>
              <Th>Name</Th>
              <Th>Category</Th>
              <Th>Units Sold</Th>
              <Th>Revenue</Th>
              <Th>Growth</Th>
              <Th>Inventory</Th>
            </tr>
          </thead>
          <tbody>
            {top.map((p, i) => (
              <tr key={p.productID} className={i % 2 ? "bg-[#3f3f3f]" : "bg-[#4a4a4a]"}>
                <Td>
                  <span className="flex items-center gap-3 font-montserrat tracking-wider">
                    <Image src={p.imageUrl} alt="" width={40} height={40} className="w-10 h-10 object-cover rounded" />
                    {p.name}
                  </span>
                </Td>
                <Td>{p.category === "Coffee" ? "Coffee" : "Cake"}</Td>
                <Td>{rows[i].units}</Td>
                <Td>{money(rows[i].revenue)}</Td>
                <Td className="text-cookie">+{rows[i].growth}%</Td>
                <Td>
                  <Pill>In stock</Pill>
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </>
  );
}
