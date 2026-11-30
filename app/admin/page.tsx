"use client";

import Link from "next/link";
import { PiWarning } from "react-icons/pi";
import { useAdmin } from "@/context/AdminContext";
import { LOW_STOCK } from "@/lib/adminData";
import { PageTitle, Panel } from "./ui";
import DashboardStats from "./DashboardStats";
import OrdersTable from "./OrdersTable";
import { useReleases } from "@/lib/useReleases";

export default function AdminDashboard() {
  const { orders, products, loading, error } = useAdmin();
  const { upcoming } = useReleases();
  const nextDrop = upcoming[0];
  const low = products.filter((p) => p.visible && p.stock <= (p.lowStockAlert ?? LOW_STOCK));
  const unpaid = orders.filter((o) => o.paymentStatus === "unpaid" && o.status !== "Refunded");
  const alerts = [
    ...(unpaid.length
      ? [{ id: "unpaid", title: "Unpaid orders", body: `${unpaid.length} order(s) are waiting for payment: ${unpaid.slice(0, 3).map((o) => o.id).join(", ")}.`, ago: "now", tone: "danger", href: "/admin/orders" }]
      : []),
    ...(low.length
      ? [{ id: "low", title: "Low stock", body: low.map((p) => `${p.name} (${p.stock} left)`).join(", ") + " — below the threshold.", ago: "now", tone: "info", href: "/admin/products" }]
      : []),
    // The next drop comes from Upcoming Releases (it used to be fixed text)
    ...(nextDrop
      ? [{
          id: "drop",
          title: "Next drop",
          body: `${nextDrop.name} launches ${new Date(nextDrop.release_at).toLocaleDateString("en-CA", { month: "short", day: "2-digit", timeZone: "America/Edmonton" })}. Check the distribution and marketing plan.`,
          ago: "",
          tone: "warning",
          href: "/admin/releases",
        }]
      : []),
  ];

  return (
    <>
      <PageTitle title="Overview" subtitle="Today’s performance and priority items" />
      {error && <p className="mb-4 text-red-400 font-serif">{error}</p>}
      <DashboardStats />

      <div className="grid grid-cols-[minmax(0,1fr)] xl:grid-cols-[1fr_250px] gap-6 mt-8">
        <Panel className="min-h-[420px]">
          <div className="flex justify-between items-center px-6 py-6">
            <h2 className="font-sans font-semibold text-xl md:text-[28px] tracking-[0.2em] uppercase text-cream">Recent orders</h2>
            <Link href="/admin/orders" className="font-sans font-semibold text-sm tracking-[0.2em] text-cookie hover:underline">
              VIEW ALL
            </Link>
          </div>
          {loading ? <p className="p-6 font-serif italic">Loading…</p> : <OrdersTable orders={orders.slice(0, 5)} />}
        </Panel>

        <Panel className="p-4">
          <h2 className="flex items-center gap-3 font-sans font-semibold text-lg tracking-[0.1em] px-1 py-2">
            <PiWarning className="text-red-400 text-2xl" aria-hidden="true" /> Priority Alerts
          </h2>
          <ul className="mt-3 space-y-3">
            {alerts.map((a) => (
              <li key={a.id} className="bg-[#2a2a2a] border border-white/10 p-2">
                <div className="flex justify-between items-baseline">
                  <p className={`font-sans font-semibold tracking-wider ${a.tone === "danger" ? "text-red-400" : a.tone === "warning" ? "text-cookie" : "text-white"}`}>
                    {a.title}
                  </p>
                  <span className="text-[10px] text-white/50">{a.ago}</span>
                </div>
                <p className="font-serif text-[11px] leading-snug mt-1">{a.body}</p>
                <Link href={a.href} className="font-serif text-xs text-cookie underline mt-1 inline-block">
                  Review
                </Link>
              </li>
            ))}
            {!alerts.length && <li className="font-serif text-sm italic px-1">Nothing needs your attention right now.</li>}
          </ul>
        </Panel>
      </div>
    </>
  );
}
