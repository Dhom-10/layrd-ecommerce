"use client";

import Link from "next/link";
import { PiWarning } from "react-icons/pi";
import { useAdmin } from "@/context/AdminContext";
import { alerts } from "@/lib/adminData";
import { PageTitle, Panel } from "./ui";
import DashboardStats from "./DashboardStats";
import OrdersTable from "./OrdersTable";

export default function AdminDashboard() {
  const { orders } = useAdmin();

  return (
    <>
      <PageTitle title="Overview" subtitle="Today’s performance and priority items" />
      <DashboardStats />

      <div className="grid grid-cols-[minmax(0,1fr)] xl:grid-cols-[1fr_250px] gap-6 mt-8">
        <Panel className="min-h-[420px]">
          <div className="flex justify-between items-center px-6 py-6">
            <h2 className="font-sans font-semibold text-xl md:text-[28px] tracking-[0.2em] uppercase text-cream">Recent orders</h2>
            <Link href="/admin/orders" className="font-sans font-semibold text-sm tracking-[0.2em] text-cookie hover:underline">
              VIEW ALL
            </Link>
          </div>
          <OrdersTable orders={orders.slice(0, 5)} />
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
          </ul>
        </Panel>
      </div>
    </>
  );
}
