"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { PiX } from "react-icons/pi";
import { AdminOrderFull, useAdmin } from "@/context/AdminContext";
import { formatDate, money } from "@/lib/adminData";
import { supabase } from "@/lib/supabase";
import { friendlyError } from "@/lib/mappers";
import { StatusText } from "./ui";

interface DetailRow {
  phone: string | null;
  delivery_method: "delivery" | "pickup";
  address: string | null;
  city: string | null;
  province: string | null;
  postal_code: string | null;
  subtotal: number | string;
  discount: number | string | null;
  coupon_code: string | null;
  shipping: number | string;
  tax: number | string;
  total: number | string;
  cancel_reason: string | null;
  order_items: { id: number; product_id: number; product_name: string; size: string | null; quantity: number; unit_price: number | string; line_total: number | string }[];
}

const PAYMENT_LABEL: Record<string, string> = {
  paid: "Paid",
  test_paid: "Paid (test card)",
  unpaid: "Waiting for payment",
  expired: "Payment expired",
  refunded: "Refunded",
};

/** Read-only details of one order, opened from the orders table. */
export default function OrderDetails({ order, onClose }: { order: AdminOrderFull; onClose: () => void }) {
  const { products } = useAdmin();
  const [row, setRow] = useState<DetailRow | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    supabase
      .from("orders")
      .select(
        "phone, delivery_method, address, city, province, postal_code, subtotal, discount, coupon_code, shipping, tax, total, cancel_reason, order_items(id, product_id, product_name, size, quantity, unit_price, line_total)"
      )
      .eq("id", order.dbId)
      .single()
      .then(({ data, error: err }) => {
        if (!alive) return;
        if (err) setError(friendlyError(err.message));
        else setRow(data as DetailRow);
      });
    return () => {
      alive = false;
    };
  }, [order.dbId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const photo = (id: number) => products.find((p) => p.productID === id)?.imageUrl;
  const n = (v: number | string | null) => Number(v ?? 0);
  const address = row && [row.address, row.city, row.province, row.postal_code].filter(Boolean).join(", ");

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={`Order ${order.id}`} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="bg-adm-surface border border-adm-line rounded-xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 space-y-5">
        <div className="flex justify-between items-start gap-4">
          <div>
            <h2 className="font-sans font-semibold text-xl tracking-[0.15em] uppercase">Order {order.id}</h2>
            <p className="font-serif text-sm text-white/70 mt-1">{formatDate(order.date)}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="text-2xl">
            <PiX />
          </button>
        </div>

        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-serif">
          <span>
            Status: <StatusText status={order.status} />
          </span>
          <span>Payment: {PAYMENT_LABEL[order.paymentStatus] ?? order.paymentStatus}</span>
          {order.wholesale && <span className="text-cookie">Wholesale order</span>}
        </div>

        {error && <p className="text-red-400 text-sm">{error}</p>}
        {!row && !error && <p className="font-serif italic text-white/70">Loading…</p>}

        {row && (
          <>
            <section>
              <h3 className="font-sans text-xs tracking-[0.2em] uppercase text-cookie mb-2">Customer</h3>
              <div className="font-serif text-sm space-y-1">
                <p>{order.customer}</p>
                <p>
                  <a href={`mailto:${order.email}`} className="underline">
                    {order.email}
                  </a>
                </p>
                {row.phone && <p>{row.phone}</p>}
              </div>
            </section>

            <section>
              <h3 className="font-sans text-xs tracking-[0.2em] uppercase text-cookie mb-2">{row.delivery_method === "delivery" ? "Delivery" : "Pickup"}</h3>
              <p className="font-serif text-sm">{row.delivery_method === "delivery" ? address || "No address given" : "Customer picks up at the store"}</p>
            </section>

            <section>
              <h3 className="font-sans text-xs tracking-[0.2em] uppercase text-cookie mb-2">Items</h3>
              <ul className="divide-y divide-white/10">
                {row.order_items.map((i) => {
                  const src = photo(i.product_id);
                  return (
                    <li key={i.id} className="flex items-center gap-3 py-2 font-serif text-sm">
                      <div className="relative size-12 shrink-0 bg-black/30">
                        {src && <Image src={src} alt="" fill sizes="48px" className="object-cover" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="truncate">{i.product_name}</p>
                        <p className="text-white/60 text-xs">
                          {i.size ? `${i.size} · ` : ""}
                          {i.quantity} × {money(n(i.unit_price))}
                        </p>
                      </div>
                      <span className="whitespace-nowrap">{money(n(i.line_total))}</span>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="font-serif text-sm space-y-1 border-t border-adm-line-strong pt-3">
              <p className="flex justify-between">
                <span>Subtotal</span>
                <span>{money(n(row.subtotal))}</span>
              </p>
              {n(row.discount) > 0 && (
                <p className="flex justify-between text-green-400">
                  <span>Discount{row.coupon_code ? ` (${row.coupon_code})` : ""}</span>
                  <span>-{money(n(row.discount))}</span>
                </p>
              )}
              <p className="flex justify-between">
                <span>Delivery</span>
                <span>{n(row.shipping) > 0 ? money(n(row.shipping)) : "Free"}</span>
              </p>
              <p className="flex justify-between">
                <span>Tax</span>
                <span>{money(n(row.tax))}</span>
              </p>
              <p className="flex justify-between font-semibold text-base pt-1">
                <span>Total</span>
                <span>{money(n(row.total))}</span>
              </p>
            </section>

            {row.cancel_reason && <p className="font-serif text-sm text-red-300">Cancel reason: {row.cancel_reason}</p>}
          </>
        )}
      </div>
    </div>
  );
}
