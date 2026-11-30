"use client";

import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from "react";
import { AdminOrder, Coupon, OrderStatus, PromoEvent } from "@/lib/adminData";
import { supabase } from "@/lib/supabase";
import { ProductRow, friendlyError, rowToProduct } from "@/lib/mappers";
import { Product } from "@/types/models";

export type AdminProduct = ReturnType<typeof rowToProduct> & { sku: string };

const STATUS_LABEL: Record<string, OrderStatus> = {
  pending_payment: "Pending Payment",
  processing: "Processing",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Refunded",
};
const STATUS_DB = Object.fromEntries(Object.entries(STATUS_LABEL).map(([k, v]) => [v, k])) as Record<OrderStatus, string>;

interface OrderRow {
  id: number;
  order_number: string;
  customer_name: string;
  email: string;
  created_at: string;
  status: string;
  payment_status: string;
  total: number | string;
  is_wholesale: boolean;
  order_items: { quantity: number; product_name: string; product_id: number; line_total: number | string }[];
}

export interface AdminOrderFull extends AdminOrder {
  dbId: number;
  paymentStatus: string;
  /** Real card payments always count; demo "test" payments only count while the store is in test mode. */
  countsAsRevenue: boolean;
  lines: { productId: number; name: string; quantity: number; lineTotal: number }[];
}

interface AdminContextType {
  loading: boolean;
  error: string | null;
  orders: AdminOrderFull[];
  setOrderStatus: (id: string, status: OrderStatus) => Promise<void>;
  products: AdminProduct[];
  updateProduct: (productID: number, changes: { stock?: number; visible?: boolean; price?: number; name?: string }) => Promise<void>;
  createProduct: (product: Product, stock: number, visible: boolean) => Promise<string | null>;
  coupons: Coupon[];
  saveCoupon: (coupon: Coupon, originalCode?: string) => Promise<string | null>;
  deleteCoupon: (code: string) => Promise<void>;
  /** Save any product columns (snake_case, as in the products table). */
  saveProductDetails: (productID: number, patch: Record<string, unknown>) => Promise<string | null>;
  events: PromoEvent[];
  saveEvent: (event: PromoEvent) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  reload: () => Promise<void>;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

const CATEGORY_DB: Record<string, string> = { Cakes: "cakes", Coffee: "coffee", Bundles: "bundles", Limited: "cakes" };

/** Admin data from Supabase. Row Level Security only lets admins read/write all of this. */
export function AdminProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<AdminOrderFull[]>([]);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [events, setEvents] = useState<PromoEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    const [o, p, c, ev, tm] = await Promise.all([
      supabase
        .from("orders")
        .select("id, order_number, customer_name, email, created_at, status, payment_status, total, is_wholesale, order_items(quantity, product_name, product_id, line_total)")
        .order("created_at", { ascending: false }),
      supabase.rpc("admin_products"),
      supabase.from("coupons").select("*").order("created_at"),
      supabase.from("promo_events").select("*").order("event_date"),
      supabase.rpc("payments_test_mode"),
    ]);
    const testMode = tm.data !== false;
    const err = o.error ?? p.error ?? c.error ?? ev.error;
    setEvents(
      ((ev.data as Record<string, unknown>[]) ?? []).map((r) => ({
        id: String(r.id),
        name: r.name as string,
        date: r.event_date as string,
        description: r.description as string,
        status: r.status as PromoEvent["status"],
      }))
    );
    setError(err ? friendlyError(err) : null);

    setOrders(
      ((o.data as OrderRow[]) ?? []).map((r) => ({
        id: `#${r.order_number}`,
        dbId: r.id,
        customer: r.customer_name,
        email: r.email,
        date: r.created_at,
        status: STATUS_LABEL[r.status] ?? "Processing",
        paymentStatus: r.payment_status,
        countsAsRevenue: r.payment_status === "paid" || (r.payment_status === "test_paid" && testMode),
        amount: Number(r.total),
        items: r.order_items.reduce((n, i) => n + i.quantity, 0),
        wholesale: r.is_wholesale,
        lines: r.order_items.map((i) => ({ productId: i.product_id, name: i.product_name, quantity: i.quantity, lineTotal: Number(i.line_total) })),
      }))
    );
    setProducts(
      ((p.data as ProductRow[]) ?? []).map((r) => ({
        ...rowToProduct(r),
        sku: `#${r.category === "coffee" ? "CO" : r.category === "bundles" ? "BD" : "CA"}-${r.id}`,
      }))
    );
    setCoupons(
      ((c.data as Record<string, unknown>[]) ?? []).map((r) => ({
        code: r.code as string,
        type: r.discount_type as Coupon["type"],
        value: Number(r.value),
        used: r.used as number,
        limit: r.usage_limit as number,
        perUser: 1,
        minOrder: Number(r.min_order),
        start: r.starts_on as string,
        expiry: (r.expires_on as string) ?? "",
        active: r.active as boolean,
      }))
    );
    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial load from Supabase
    reload();
  }, [reload]);

  async function setOrderStatus(id: string, status: OrderStatus) {
    const order = orders.find((o) => o.id === id);
    if (!order) return;
    setOrders((list) => list.map((o) => (o.id === id ? { ...o, status } : o)));
    const { error } = await supabase.from("orders").update({ status: STATUS_DB[status] }).eq("id", order.dbId);
    if (error) setError(friendlyError(error));
    // Cancelling puts the stock back (and un-cancelling takes it again), so refresh products too
    if (error || status === "Refunded" || order.status === "Refunded") reload();
  }

  async function updateProduct(productID: number, changes: { stock?: number; visible?: boolean; price?: number; name?: string }) {
    setProducts((list) => list.map((p) => (p.productID === productID ? { ...p, ...changes } : p)));
    const patch: Record<string, unknown> = {};
    if (changes.stock !== undefined) patch.stock = changes.stock;
    if (changes.visible !== undefined) patch.active = changes.visible;
    if (changes.price !== undefined) patch.price = changes.price;
    if (changes.name !== undefined) patch.name = changes.name;
    const { error } = await supabase.from("products").update(patch).eq("id", productID);
    if (error) {
      setError(friendlyError(error));
      reload();
    }
  }

  async function createProduct(p: Product, stock: number, visible: boolean) {
    const nextId = Math.max(0, ...products.map((x) => x.productID)) + 1;
    const { error } = await supabase.from("products").insert({
      id: nextId,
      name: p.name,
      price: p.price,
      wholesale_price: Math.round(p.price * 0.7 * 100) / 100,
      tag: p.category === "Limited" ? "LIMITED" : "",
      description: p.description,
      image_url: p.imageUrl,
      category: CATEGORY_DB[p.category],
      flavors: p.flavors.map((f) => f.toLowerCase()),
      pack_size: p.size,
      sizes: p.category === "Bundles" || p.category === "Coffee" ? null : ["SMALL", "REGULAR", "LARGE"],
      added_order: nextId,
      stock,
      active: visible,
    });
    if (error) return friendlyError(error);
    await reload();
    return null;
  }

  async function saveCoupon(coupon: Coupon, originalCode?: string) {
    const row = {
      code: coupon.code,
      discount_type: coupon.type,
      value: coupon.value,
      min_order: coupon.minOrder,
      usage_limit: coupon.limit,
      starts_on: coupon.start || new Date().toISOString().slice(0, 10),
      expires_on: coupon.expiry || null,
      active: coupon.active,
    };
    const { error } =
      originalCode && originalCode !== coupon.code
        ? await supabase.from("coupons").update(row).eq("code", originalCode)
        : await supabase.from("coupons").upsert(row);
    if (error) return friendlyError(error);
    await reload();
    return null;
  }

  async function saveProductDetails(productID: number, patch: Record<string, unknown>) {
    const { error } = await supabase.from("products").update(patch).eq("id", productID);
    if (error) return friendlyError(error);
    await reload();
    return null;
  }

  async function saveEvent(event: PromoEvent) {
    const row = { name: event.name, event_date: event.date, description: event.description, status: event.status };
    const isNew = !/^\d+$/.test(event.id);
    if (!isNew) setEvents((list) => list.map((e) => (e.id === event.id ? event : e)));
    const { error } = isNew
      ? await supabase.from("promo_events").insert(row)
      : await supabase.from("promo_events").update(row).eq("id", Number(event.id));
    if (error) setError(friendlyError(error));
    if (isNew || error) await reload();
  }

  async function deleteEvent(id: string) {
    setEvents((list) => list.filter((e) => e.id !== id));
    const { error } = await supabase.from("promo_events").delete().eq("id", Number(id));
    if (error) {
      setError(friendlyError(error));
      reload();
    }
  }

  async function deleteCoupon(code: string) {
    setCoupons((list) => list.filter((c) => c.code !== code));
    const { error } = await supabase.from("coupons").delete().eq("code", code);
    if (error) {
      setError(friendlyError(error));
      reload();
    }
  }

  return (
    <AdminContext.Provider
      value={{
        loading,
        error,
        orders,
        setOrderStatus,
        products,
        updateProduct,
        createProduct,
        coupons,
        saveCoupon,
        deleteCoupon,
        saveProductDetails,
        events,
        saveEvent,
        deleteEvent,
        reload,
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
