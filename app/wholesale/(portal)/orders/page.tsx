"use client";

import { useState } from "react";
import { PiMoney, PiTote, PiPackage, PiArrowsClockwise } from "react-icons/pi";
import { formatDate, money } from "@/lib/adminData";
import { useWholesaleOrders } from "@/lib/wholesale";

export default function WholesaleOrders() {
  const { orders } = useWholesaleOrders();
  const [tab, setTab] = useState<"All" | "Recurring" | "One-time">("All");
  const shown = orders.filter((o) => tab === "All" || (tab === "Recurring" ? o.recurring : !o.recurring));
  const stats = [
    { label: "Total spent", value: money(orders.reduce((n, o) => n + o.total, 0)), icon: PiMoney },
    { label: "Total orders", value: String(orders.length), icon: PiTote },
    { label: "Cans ordered", value: String(orders.reduce((n, o) => n + o.cans, 0)), icon: PiPackage },
    { label: "Recurring", value: String(orders.filter((o) => o.recurring).length), icon: PiArrowsClockwise },
  ];
  const statusColor: Record<string, string> = {
    Processing: "text-gold",
    "Out for delivery": "underline font-semibold",
    Delivered: "font-semibold text-white/80",
    "Pending Payment": "text-red-400",
    Refunded: "text-white/50",
  };

  return (
    <>
      <h1 className="text-gold text-3xl tracking-[0.1em] font-semibold">Order history</h1>
      <div className="flex gap-8 md:gap-20 mt-6 md:ml-10 text-lg tracking-wider" role="tablist">
        {(["All", "Recurring", "One-time"] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={tab === t ? "text-gold underline underline-offset-4" : ""}>
            {t}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 md:gap-8 mt-10 max-w-5xl mx-auto">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="bg-[#3f3f3f] border border-gold/70 rounded-sm p-4">
            <div className="flex justify-between text-sm font-semibold uppercase">
              {label} <Icon className="text-2xl" aria-hidden="true" />
            </div>
            <p className="text-2xl mt-3">{value}</p>
          </div>
        ))}
      </div>

      <div className="relative mt-10 border border-gold/70 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-[#3f3f3f] text-gold">
            <tr>
              {["Order ID", "Quantity", "Date", "Status", "Total"].map((h) => (
                <th key={h} className="text-left font-medium px-6 md:px-10 py-5 whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((o, i) => (
              <tr key={o.id + o.date} className={i % 2 ? "bg-[#3f3f3f]" : "bg-[#4a4a4a]"}>
                <td className="px-6 md:px-10 py-4 text-white/70">{o.id}</td>
                <td className="px-6 md:px-10 py-4 text-white/70">{o.cans} cans</td>
                <td className="px-6 md:px-10 py-4 text-white/70 whitespace-nowrap">{formatDate(o.date)}</td>
                <td className={`px-6 md:px-10 py-4 ${statusColor[o.status]}`}>{o.status}</td>
                <td className="px-6 md:px-10 py-4 text-white/70">{money(o.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
