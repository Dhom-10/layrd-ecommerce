"use client";

import { useState } from "react";
import { PiMoney, PiTote, PiPackage, PiReceipt } from "react-icons/pi";
import { formatDate, money } from "@/lib/adminData";
import { useWholesaleOrders } from "@/lib/wholesale";
import { Panel, Segmented, StatCard, Td, Th } from "@/app/admin/(panel)/ui";

const label = (s: string) => s.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());

export default function WholesaleOrders() {
  const { orders, loading } = useWholesaleOrders();
  const [tab, setTab] = useState<"All" | "Paid" | "Awaiting payment">("All");
  const shown = orders.filter((o) => tab === "All" || (tab === "Paid" ? o.paymentStatus !== "unpaid" : o.paymentStatus === "unpaid"));
  const stats = [
    { label: "Total spent", value: money(orders.filter((o) => o.paymentStatus !== "unpaid").reduce((n, o) => n + o.total, 0)), icon: PiMoney },
    { label: "Total orders", value: String(orders.length), icon: PiTote },
    { label: "Units ordered", value: String(orders.reduce((n, o) => n + o.cans, 0)), icon: PiPackage },
    { label: "To invoice", value: String(orders.filter((o) => o.paymentStatus === "unpaid").length), icon: PiReceipt },
  ];
  const statusColor: Record<string, { pill: string; dot: string }> = {
    processing: { pill: "bg-cookie/15 text-adm-accent", dot: "bg-cookie" },
    out_for_delivery: { pill: "bg-sky-500/15 text-sky-500", dot: "bg-sky-500" },
    delivered: { pill: "bg-green-500/15 text-green-500", dot: "bg-green-500" },
    pending_payment: { pill: "bg-red-500/15 text-red-500", dot: "bg-red-500" },
    cancelled: { pill: "bg-adm-raised text-adm-muted line-through", dot: "bg-adm-muted" },
  };

  return (
    <>
      <h1 className="font-sans font-semibold text-2xl md:text-[26px] tracking-[0.18em] uppercase text-adm-title">Order history</h1>
      <p className="font-serif italic text-base md:text-lg text-adm-muted mt-1">Every wholesale order and its status</p>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6 mt-8">
        {stats.map(({ label: l, value, icon: Icon }) => (
          <StatCard
            key={l}
            label={l}
            value={value}
            icon={<Icon />}
            active={(l === "To invoice" && tab === "Awaiting payment") || (l === "Total spent" && tab === "Paid")}
            onClick={
              l === "To invoice"
                ? () => setTab((t) => (t === "Awaiting payment" ? "All" : "Awaiting payment"))
                : l === "Total spent"
                  ? () => setTab((t) => (t === "Paid" ? "All" : "Paid"))
                  : undefined
            }
          />
        ))}
      </div>

      <Panel className="relative mt-6 overflow-hidden">
        <div className="flex flex-wrap justify-between items-center gap-3 px-5 py-4 border-b border-adm-line">
          <h2 className="font-sans font-semibold text-sm tracking-[0.15em] uppercase text-adm-title">Orders</h2>
          <div className="w-full sm:w-80">
            <Segmented label="Filter orders" options={["All", "Paid", "Awaiting payment"] as const} value={tab} onChange={setTab} />
          </div>
        </div>
        <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-adm-raised/50 border-b border-adm-line">
            <tr>
              {["Order ID", "Quantity", "Date", "Status", "Total"].map((h) => (
                <Th key={h}>{h}</Th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={5} className="px-4 py-2">
                  <div className="h-10 rounded-md bg-adm-raised animate-pulse" />
                </td>
              </tr>
            )}
            {!loading && shown.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center font-serif italic text-adm-muted">
                  No orders here yet.
                </td>
              </tr>
            )}
            {shown.map((o, i) => (
              <tr key={o.id} className={`hover:bg-adm-raised/50 transition-colors ${i ? "border-t border-adm-line" : ""}`}>
                <Td className="font-montserrat text-xs tracking-wide">#{o.orderNumber}</Td>
                <Td>{o.cans} units</Td>
                <Td className="text-adm-muted">{formatDate(o.date)}</Td>
                <Td>
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-montserrat text-xs font-medium ${(statusColor[o.status] ?? statusColor.processing).pill}`}>
                    <span className={`size-1.5 rounded-full ${(statusColor[o.status] ?? statusColor.processing).dot}`} aria-hidden="true" />
                    {label(o.status)}
                  </span>
                </Td>
                <Td className="font-semibold tabular-nums">{money(o.total)}</Td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </Panel>
    </>
  );
}
