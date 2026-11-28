"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import {
  AdminOrder,
  Coupon,
  InventoryItem,
  OrderStatus,
  PromoEvent,
  seedCoupons,
  seedEvents,
  seedInventory,
  seedOrders,
} from "@/lib/adminData";
import { getOrderHistory } from "@/context/CartContext";
import { Product } from "@/types/models";

interface AdminContextType {
  orders: AdminOrder[];
  setOrderStatus: (id: string, status: OrderStatus) => void;
  inventory: InventoryItem[];
  updateInventory: (productID: number, changes: Partial<InventoryItem>) => void;
  coupons: Coupon[];
  saveCoupon: (coupon: Coupon, originalCode?: string) => void;
  deleteCoupon: (code: string) => void;
  events: PromoEvent[];
  saveEvent: (event: PromoEvent) => void;
  /** Products created in the admin (added to the store catalogue). */
  customProducts: Product[];
  saveProduct: (product: Product, stock: number, visible: boolean) => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);
const KEY = "layrd-admin";

/** Admin edits are saved in this browser so the demo feels real. */
export function AdminProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<AdminOrder[]>(seedOrders);
  const [inventory, setInventory] = useState<InventoryItem[]>(seedInventory);
  const [coupons, setCoupons] = useState<Coupon[]>(seedCoupons);
  const [events, setEvents] = useState<PromoEvent[]>(seedEvents);
  const [customProducts, setCustomProducts] = useState<Product[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- localStorage is only available after mount */
    let statusOverrides: Record<string, OrderStatus> = {};
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
      if (saved) {
        setInventory(saved.inventory ?? seedInventory);
        setCoupons(saved.coupons ?? seedCoupons);
        setEvents(saved.events ?? seedEvents);
        setCustomProducts(saved.customProducts ?? []);
        statusOverrides = saved.statusOverrides ?? {};
      }
    } catch {
      // ignore
    }
    // Real orders placed in the storefront show up first
    const storeOrders: AdminOrder[] = getOrderHistory().map((o) => ({
      id: o.orderNumber,
      customer: o.customerName || o.email,
      email: o.email,
      date: o.createdAt,
      status: "Processing",
      amount: o.total,
      items: o.items.reduce((n, i) => n + i.quantity, 0),
    }));
    setOrders(
      [...storeOrders, ...seedOrders].map((o) => (statusOverrides[o.id] ? { ...o, status: statusOverrides[o.id] } : o))
    );
    setLoaded(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      const statusOverrides = Object.fromEntries(orders.map((o) => [o.id, o.status]));
      localStorage.setItem(KEY, JSON.stringify({ inventory, coupons, events, statusOverrides, customProducts }));
    } catch {
      // ignore
    }
  }, [orders, inventory, coupons, events, customProducts, loaded]);

  return (
    <AdminContext.Provider
      value={{
        orders,
        setOrderStatus: (id, status) => setOrders((list) => list.map((o) => (o.id === id ? { ...o, status } : o))),
        inventory,
        updateInventory: (productID, changes) =>
          setInventory((list) => list.map((i) => (i.productID === productID ? { ...i, ...changes } : i))),
        coupons,
        saveCoupon: (coupon, originalCode) =>
          setCoupons((list) => {
            const key = originalCode ?? coupon.code;
            return list.some((c) => c.code === key)
              ? list.map((c) => (c.code === key ? coupon : c))
              : [...list, coupon];
          }),
        deleteCoupon: (code) => setCoupons((list) => list.filter((c) => c.code !== code)),
        events,
        saveEvent: (event) =>
          setEvents((list) => (list.some((e) => e.id === event.id) ? list.map((e) => (e.id === event.id ? event : e)) : [...list, event])),
        customProducts,
        saveProduct: (product, stock, visible) => {
          setCustomProducts((list) =>
            list.some((p) => p.productID === product.productID)
              ? list.map((p) => (p.productID === product.productID ? product : p))
              : [...list, product]
          );
          setInventory((list) =>
            list.some((i) => i.productID === product.productID)
              ? list.map((i) => (i.productID === product.productID ? { ...i, stock, visible } : i))
              : [...list, { productID: product.productID, sku: `#NP-${product.productID}`, stock, visible }]
          );
        },
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside an AdminProvider");
  return ctx;
}
