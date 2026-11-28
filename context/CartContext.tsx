"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { CartItem, Order, Product } from "@/types/models";
import { seedCoupons, Coupon } from "@/lib/adminData";

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  addItem: (product: Product, quantity?: number, variant?: string) => void;
  removeItem: (productID: number, variant?: string) => void;
  increaseQuantity: (productID: number, variant?: string) => void;
  decreaseQuantity: (productID: number, variant?: string) => void;
  clearCart: () => void;
  getTotal: () => number;
  promoCode: string | null;
  applyPromo: (code: string) => string | null;
  getDiscount: () => number;
  lastOrder: Order | null;
  setLastOrder: (order: Order) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const STORAGE_KEY = "layrd-cart";
const ORDER_KEY = "layrd-last-order";
const HISTORY_KEY = "layrd-orders";

/** Active coupons, using any changes the admin made in this browser. */
function getCoupons(): Coupon[] {
  try {
    const saved = JSON.parse(localStorage.getItem("layrd-admin") ?? "null");
    return saved?.coupons ?? seedCoupons;
  } catch {
    return seedCoupons;
  }
}

function couponIsUsable(c: Coupon) {
  const today = new Date().toISOString().slice(0, 10);
  return c.active && c.used < c.limit && (!c.expiry || c.expiry >= today) && (!c.start || c.start <= today);
}

/** All orders placed in this browser (newest first). Used by the account and admin pages. */
export function getOrderHistory(): Order[] {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]");
  } catch {
    return [];
  }
}

const sameLine = (item: CartItem, productID: number, variant?: string) =>
  item.product.productID === productID && (item.variant ?? "") === (variant ?? "");

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [promoCode, setPromoCode] = useState<string | null>(null);
  const [lastOrder, setLastOrderState] = useState<Order | null>(null);
  const [loaded, setLoaded] = useState(false);

  // Load saved cart once in the browser (localStorage isn't available during server rendering,
  // so this has to happen after mount).
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setItems(parsed.items ?? []);
        setPromoCode(parsed.promoCode ?? null);
      }
      const order = localStorage.getItem(ORDER_KEY);
      if (order) setLastOrderState(JSON.parse(order));
    } catch {
      // storage unavailable — cart just won't persist
    }
    setLoaded(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, promoCode }));
    } catch {
      // ignore
    }
  }, [items, promoCode, loaded]);

  function addItem(product: Product, quantity = 1, variant?: string) {
    setItems((prev) => {
      const existing = prev.find((i) => sameLine(i, product.productID, variant));
      if (existing) {
        return prev.map((i) =>
          sameLine(i, product.productID, variant) ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [...prev, { product, quantity, variant }];
    });
  }

  function removeItem(productID: number, variant?: string) {
    setItems((prev) => prev.filter((i) => !sameLine(i, productID, variant)));
  }

  function increaseQuantity(productID: number, variant?: string) {
    setItems((prev) =>
      prev.map((i) => (sameLine(i, productID, variant) ? { ...i, quantity: i.quantity + 1 } : i))
    );
  }

  function decreaseQuantity(productID: number, variant?: string) {
    setItems((prev) =>
      prev
        .map((i) => (sameLine(i, productID, variant) ? { ...i, quantity: i.quantity - 1 } : i))
        .filter((i) => i.quantity > 0)
    );
  }

  function clearCart() {
    setItems([]);
    setPromoCode(null);
  }

  function getTotal(): number {
    return items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  }

  /** Returns an error message, or null when the code was applied. */
  function applyPromo(code: string): string | null {
    const normalized = code.trim().toUpperCase();
    const coupon = getCoupons().find((c) => c.code.toUpperCase() === normalized);
    if (!coupon || !couponIsUsable(coupon)) return "That code isn't valid.";
    if (getTotal() < coupon.minOrder) return `This code needs a minimum order of $${coupon.minOrder}.`;
    setPromoCode(coupon.code);
    return null;
  }

  function getDiscount(): number {
    if (!promoCode) return 0;
    const coupon = getCoupons().find((c) => c.code === promoCode);
    const subtotal = getTotal();
    if (!coupon || !couponIsUsable(coupon) || subtotal < coupon.minOrder) return 0;
    const off = coupon.type === "percent" ? subtotal * (coupon.value / 100) : coupon.value;
    return Math.min(off, subtotal);
  }

  function setLastOrder(order: Order) {
    setLastOrderState(order);
    try {
      localStorage.setItem(ORDER_KEY, JSON.stringify(order));
      const history: Order[] = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]");
      localStorage.setItem(HISTORY_KEY, JSON.stringify([order, ...history].slice(0, 50)));
    } catch {
      // ignore
    }
  }

  const itemCount = items.reduce((n, i) => n + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        addItem,
        removeItem,
        increaseQuantity,
        decreaseQuantity,
        clearCart,
        getTotal,
        promoCode,
        applyPromo,
        getDiscount,
        lastOrder,
        setLastOrder,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside a CartProvider");
  return context;
}
