"use client";

import { useCallback, useEffect, useState } from "react";
import { wholesaleTiers } from "@/lib/adminData";
import { supabase } from "@/lib/supabase";
import { friendlyError } from "@/lib/mappers";
import { useAuth } from "@/context/AuthContext";

export interface WholesaleProduct {
  id: number;
  name: string;
  description: string;
  image_url: string;
  category: string;
  flavors: string[];
  pack_size: string;
  price: number;
  wholesale_price: number;
  wholesale_min_qty: number;
  stock: number;
}

export interface WholesaleOrder {
  id: number;
  orderNumber: string;
  cans: number;
  date: string;
  status: string;
  paymentStatus: string;
  total: number;
  token: string;
}

export function tierFor(cans: number) {
  return [...wholesaleTiers].reverse().find((t) => cans >= t.min) ?? null;
}

/** Wholesale catalogue with partner pricing (database function only answers wholesale/admin users). */
export function useWholesaleCatalog() {
  const [items, setItems] = useState<WholesaleProduct[]>([]);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    supabase.rpc("get_wholesale_catalog").then(({ data, error }) => {
      if (error) setError(friendlyError(error));
      else
        setItems(
          ((data as WholesaleProduct[]) ?? []).map((p) => ({ ...p, price: Number(p.price), wholesale_price: Number(p.wholesale_price) }))
        );
    });
  }, []);
  return { items, error };
}

/** This partner's orders from Supabase, plus a helper to place a new one. */
export function useWholesaleOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<WholesaleOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from("orders")
      .select("id, order_number, created_at, status, payment_status, total, public_token, order_items(quantity)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setOrders(
      (data ?? []).map((o) => ({
        id: o.id,
        orderNumber: o.order_number,
        cans: (o.order_items as { quantity: number }[]).reduce((n, i) => n + i.quantity, 0),
        date: o.created_at,
        status: o.status,
        paymentStatus: o.payment_status,
        total: Number(o.total),
        token: o.public_token,
      }))
    );
    setLoading(false);
  }, [user]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load from Supabase
    reload();
  }, [reload]);

  async function placeOrder(lines: { productId: number; quantity: number }[]) {
    if (!user) return { error: "Please sign in again." };
    const { data, error } = await supabase.rpc("place_order", {
      p_customer: { name: user.company ?? user.name, email: user.email, phone: user.phone, address: user.address || "To be confirmed" },
      p_items: lines,
      p_delivery: "delivery",
      p_coupon: null,
    });
    if (error) return { error: friendlyError(error) };
    await reload();
    return { order: data as { id: number; orderNumber: string; total: number; token: string } };
  }

  return { orders, loading, placeOrder, reload };
}
