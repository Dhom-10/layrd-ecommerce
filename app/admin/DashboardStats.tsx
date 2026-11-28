"use client";

import { PiMoney, PiTote, PiIdentificationCard, PiStorefront } from "react-icons/pi";
import { useAdmin } from "@/context/AdminContext";
import { money, seedCustomers } from "@/lib/adminData";
import { StatCard } from "./ui";

export default function DashboardStats() {
  const { orders } = useAdmin();
  const revenue = orders.filter((o) => o.status !== "Refunded").reduce((n, o) => n + o.amount, 0);
  const wholesale = seedCustomers.filter((c) => c.type === "Wholesale").length;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] sm:grid-cols-2 xl:grid-cols-4 gap-5 md:gap-10">
      <StatCard label="Revenue" value={money(revenue)} change={5.64} icon={<PiMoney />} />
      <StatCard label="Total orders" value={String(orders.length)} change={4.56} icon={<PiTote />} />
      <StatCard label="New customers" value={String(seedCustomers.length)} change={0} icon={<PiIdentificationCard />} />
      <StatCard label="Active wholesale" value={String(wholesale)} change={-5} icon={<PiStorefront />} />
    </div>
  );
}
