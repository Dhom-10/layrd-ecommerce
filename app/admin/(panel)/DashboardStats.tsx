"use client";

import { PiMoney, PiTote, PiIdentificationCard, PiStorefront } from "react-icons/pi";
import { useAdmin } from "@/context/AdminContext";
import { money } from "@/lib/adminData";
import { revenue, summarizeCustomers, weekChange } from "@/lib/adminStats";
import { StatCard } from "./ui";

export default function DashboardStats() {
  const { orders } = useAdmin();
  const customers = summarizeCustomers(orders);
  const wholesale = customers.filter((c) => c.type === "Wholesale").length;

  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6">
      <StatCard label="Revenue" value={money(revenue(orders))} change={weekChange(orders, revenue)} icon={<PiMoney />} href="/admin/analytics" />
      <StatCard label="Total orders" value={String(orders.length)} change={weekChange(orders, (l) => l.length)} icon={<PiTote />} href="/admin/orders" />
      <StatCard label="Customers" value={String(customers.length)} icon={<PiIdentificationCard />} note="All time" href="/admin/customers" />
      <StatCard label="Active wholesale" value={String(wholesale)} icon={<PiStorefront />} note="Wholesale accounts" href="/admin/customers?type=Wholesale" />
    </div>
  );
}
