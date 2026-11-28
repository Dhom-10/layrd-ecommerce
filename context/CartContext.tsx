"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { CartItem, Order, Product } from "@/types/models";
import { promoCodes } from "@/lib/data";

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
  applyPromo: (code: string) => boolean;
  getDiscount: () => number;
  lastOrder: Order | null;
  setLastOrder: (order: Order) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const STORAGE_KEY = "layrd-cart";
const ORDER_KEY = "layrd-last-order";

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

  function applyPromo(code: string): boolean {
    const normalized = code.trim().toUpperCase();
    if (promoCodes[normalized] !== undefined) {
      setPromoCode(normalized);
      return true;
    }
    return false;
  }

  function getDiscount(): number {
    if (!promoCode) return 0;
    return getTotal() * (promoCodes[promoCode] ?? 0);
  }

  function setLastOrder(order: Order) {
    setLastOrderState(order);
    try {
      localStorage.setItem(ORDER_KEY, JSON.stringify(order));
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
