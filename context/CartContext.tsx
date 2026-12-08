"use client";

import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from "react";
import { CartItem, Product } from "@/types/models";
import { supabase } from "@/lib/supabase";
import { friendlyError, PUBLIC_PRODUCT_COLUMNS, ProductRow, rowToProduct } from "@/lib/mappers";
import { unitPrice } from "@/lib/pricing";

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
  applyPromo: (code: string) => Promise<string | null>;
  removePromo: () => void;
  getDiscount: () => number;
  /** The last thing added, so the header can show a "added to cart" toast. */
  lastAdded: { product: Product; quantity: number; variant?: string; at: number } | null;
  dismissLastAdded: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const STORAGE_KEY = "layrd-cart";

const sameLine = (item: CartItem, productID: number, variant?: string) =>
  item.product.productID === productID && (item.variant ?? "") === (variant ?? "");

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [promoCode, setPromoCode] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [lastAdded, setLastAdded] = useState<CartContextType["lastAdded"]>(null);
  const dismissLastAdded = useCallback(() => setLastAdded(null), []);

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
    } catch {
      // storage unavailable — cart just won't persist
    }
    setLoaded(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // The saved cart keeps a copy of each product. Refresh prices/sizes/photos from the database once,
  // so the cart and checkout show what the database will actually charge; drop items that are no longer sold.
  useEffect(() => {
    if (!loaded) return;
    const ids = [...new Set(items.map((i) => i.product.productID))];
    if (ids.length === 0) return;
    let cancelled = false;
    supabase
      .from("products")
      .select(PUBLIC_PRODUCT_COLUMNS)
      .in("id", ids)
      .eq("active", true)
      .then(({ data, error }) => {
        if (cancelled || error || !data) return;
        const fresh = new Map((data as unknown as ProductRow[]).map((r) => [r.id, rowToProduct(r)]));
        setItems((prev) =>
          prev
            .filter((i) => fresh.has(i.product.productID))
            .map((i) => ({ ...i, product: { ...i.product, ...fresh.get(i.product.productID)! } }))
        );
      });
    return () => {
      cancelled = true;
    };
    // run once after the saved cart is loaded
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, promoCode }));
    } catch {
      // ignore
    }
  }, [items, promoCode, loaded]);

  // Re-check the code whenever the cart total changes (minimums, % of a new total)
  const subtotalKey = items.reduce((n, i) => n + unitPrice(i.product, i.variant) * i.quantity, 0);
  useEffect(() => {
    if (!promoCode) return;
    supabase.rpc("coupon_discount", { p_code: promoCode, p_subtotal: subtotalKey }).then(({ data, error }) => {
      if (error) {
        setPromoCode(null);
        setDiscount(0);
      } else setDiscount(Number(data) || 0);
    });
  }, [promoCode, subtotalKey]);

  function addItem(product: Product, quantity = 1, variant?: string) {
    setLastAdded({ product, quantity, variant, at: Date.now() });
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
    return items.reduce((sum, i) => sum + unitPrice(i.product, i.variant) * i.quantity, 0);
  }

  /** Checks the code with the database. Returns an error message, or null when applied. */
  async function applyPromo(code: string): Promise<string | null> {
    const normalized = code.trim().toUpperCase();
    const { data, error } = await supabase.rpc("coupon_discount", { p_code: normalized, p_subtotal: getTotal() });
    if (error) return friendlyError(error);
    setPromoCode(normalized);
    setDiscount(Number(data) || 0);
    return null;
  }

  function removePromo() {
    setPromoCode(null);
    setDiscount(0);
  }

  function getDiscount(): number {
    return promoCode ? discount : 0;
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
        removePromo,
        getDiscount,
        lastAdded,
        dismissLastAdded,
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
