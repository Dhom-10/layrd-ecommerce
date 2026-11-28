"use client";

import { useEffect, useState } from "react";
import { OrderStatus, wholesaleOrders, wholesaleTiers } from "@/lib/adminData";

export interface WholesaleOrder {
  id: string;
  cans: number;
  date: string;
  status: OrderStatus;
  total: number;
  recurring: boolean;
  note?: string;
}

const KEY = "layrd-wholesale-orders";
export const BASE_CAN_PRICE = 3.6;

export function tierFor(cans: number) {
  return [...wholesaleTiers].reverse().find((t) => cans >= t.min) ?? null;
}

export function quote(cans: number) {
  const tier = tierFor(cans);
  return cans * BASE_CAN_PRICE * (1 - (tier?.discount ?? 0) / 100);
}

/** Wholesale orders: seed history plus requests made in this browser. */
export function useWholesaleOrders() {
  const [orders, setOrders] = useState<WholesaleOrder[]>(wholesaleOrders);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- localStorage is only available after mount */
    try {
      const saved: WholesaleOrder[] = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      setOrders([...saved, ...wholesaleOrders]);
    } catch {
      // ignore
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  function addOrder(order: Omit<WholesaleOrder, "id" | "date" | "status">) {
    const full: WholesaleOrder = {
      ...order,
      id: `#WO-${Date.now().toString().slice(-4)}`,
      date: new Date().toISOString(),
      status: "Pending Payment",
    };
    setOrders((list) => [full, ...list]);
    try {
      const saved: WholesaleOrder[] = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      localStorage.setItem(KEY, JSON.stringify([full, ...saved]));
    } catch {
      // ignore
    }
    return full;
  }

  return { orders, addOrder };
}
