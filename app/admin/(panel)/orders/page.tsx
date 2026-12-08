"use client";

import { useState, use } from "react";
import { PiMagnifyingGlass } from "react-icons/pi";
import { useAdmin } from "@/context/AdminContext";
import { OrderStatus } from "@/lib/adminData";
import { PageTitle, Panel } from "../ui";
import DashboardStats from "../DashboardStats";
import OrdersTable from "../OrdersTable";

const filters: ("All" | OrderStatus)[] = ["All", "Processing", "Out for delivery", "Delivered", "Pending Payment", "Refunded"];

export default function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = use(searchParams);
  const { orders } = useAdmin();
  const [query, setQuery] = useState(q ?? "");
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");

  const shown = orders.filter(
    (o) =>
      (filter === "All" || o.status === filter) &&
      `${o.id} ${o.customer} ${o.email}`.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <>
      <PageTitle title="Orders" subtitle="View and manage orders" />
      <DashboardStats />

      <Panel className="mt-8">
        <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between px-6 py-5">
          <label className="flex items-center gap-3 bg-adm-raised h-10 px-4 w-full md:w-[340px]">
            <PiMagnifyingGlass className="text-xl" aria-hidden="true" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by order ID or customer"
              aria-label="Search orders"
              className="bg-transparent outline-none font-serif text-sm flex-1"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            {filters.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`text-xs font-montserrat px-3 py-1.5 rounded-full border ${filter === f ? "bg-cookie text-black border-cookie" : "border-white/30"}`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <OrdersTable orders={shown} editable />
      </Panel>
    </>
  );
}
