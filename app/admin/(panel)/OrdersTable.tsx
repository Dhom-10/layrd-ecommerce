"use client";

import { useState } from "react";
import { OrderStatus, formatDate, money } from "@/lib/adminData";
import { AdminOrderFull, useAdmin } from "@/context/AdminContext";
import { StatusText, Td, Th } from "./ui";
import OrderDetails from "./OrderDetails";

const statuses: OrderStatus[] = ["Processing", "Out for delivery", "Delivered", "Pending Payment", "Refunded"];

export default function OrdersTable({ orders, editable = false }: { orders: AdminOrderFull[]; editable?: boolean }) {
  const { setOrderStatus } = useAdmin();
  const [viewing, setViewing] = useState<AdminOrderFull | null>(null);

  if (orders.length === 0) return <p className="p-6 font-serif italic text-white/70">No orders found.</p>;

  return (
    <div className="relative overflow-x-auto">
      <table className="w-full">
        <thead className="bg-[#2a2a2a] border-y border-cookie/50">
          <tr>
            <Th>Order ID</Th>
            <Th>Customer</Th>
            <Th>Date</Th>
            <Th>Status</Th>
            <Th>Amount</Th>
            <Th>
              <span className="sr-only">Details</span>
            </Th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o, i) => (
            <tr key={o.id + o.date} className={i % 2 ? "bg-[#3f3f3f]" : "bg-[#4a4a4a]"}>
              <Td>{o.id}</Td>
              <Td className={o.wholesale ? "underline font-semibold" : ""}>{o.customer}</Td>
              <Td>{formatDate(o.date)}</Td>
              <Td>
                {editable ? (
                  <select
                    value={o.status}
                    onChange={(e) => setOrderStatus(o.id, e.target.value as OrderStatus)}
                    aria-label={`Status for ${o.id}`}
                    className="bg-[#2a2a2a] border border-cookie/60 rounded-sm px-2 py-1 font-serif text-sm"
                  >
                    {statuses.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                ) : (
                  <StatusText status={o.status} />
                )}
              </Td>
              <Td>{money(o.amount)}</Td>
              <Td>
                <button onClick={() => setViewing(o)} className="underline underline-offset-4 text-cookie hover:text-cream" aria-label={`View details of ${o.id}`}>
                  View
                </button>
              </Td>
            </tr>
          ))}
        </tbody>
      </table>
      {viewing && <OrderDetails order={viewing} onClose={() => setViewing(null)} />}
    </div>
  );
}
