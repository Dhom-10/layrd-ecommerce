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

  if (orders.length === 0) return <p className="p-8 text-center font-serif italic text-adm-muted">No orders found.</p>;

  return (
    <div className="relative overflow-x-auto">
      <table className="w-full">
        <thead className="bg-adm-raised/50 border-b border-adm-line">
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
            <tr key={o.id + o.date} className={`hover:bg-adm-raised/50 transition-colors ${i ? "border-t border-adm-line" : ""}`}>
              <Td className="font-montserrat text-xs tracking-wide">{o.id}</Td>
              <Td>
                <span className="flex items-center gap-2">
                  {o.customer}
                  {o.wholesale && <span className="rounded-full bg-cookie/15 text-adm-accent px-2 py-0.5 font-montserrat text-[10px] font-medium uppercase tracking-wider">Wholesale</span>}
                </span>
              </Td>
              <Td className="text-adm-muted">{formatDate(o.date)}</Td>
              <Td>
                {editable ? (
                  <select
                    value={o.status}
                    onChange={(e) => setOrderStatus(o.id, e.target.value as OrderStatus)}
                    aria-label={`Status for ${o.id}`}
                    className="bg-adm-bg border border-adm-line-strong rounded-md px-2 py-1 font-serif text-sm focus:border-cookie outline-none"
                  >
                    {statuses.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                ) : (
                  <StatusText status={o.status} />
                )}
              </Td>
              <Td className="font-semibold tabular-nums">{money(o.amount)}</Td>
              <Td className="text-right">
                <button onClick={() => setViewing(o)} className="rounded-md border border-adm-line-strong px-3 py-1 font-montserrat text-xs text-adm-accent hover:border-cookie hover:bg-cookie/10 transition-colors" aria-label={`View details of ${o.id}`}>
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
