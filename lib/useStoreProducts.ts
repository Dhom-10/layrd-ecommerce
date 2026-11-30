"use client";

import { useEffect, useState } from "react";
import { products as fallbackProducts } from "@/lib/data";
import { supabase } from "@/lib/supabase";
import { PUBLIC_PRODUCT_COLUMNS, ProductRow, rowToProduct } from "@/lib/mappers";
import { Product } from "@/types/models";

export interface StoreProduct extends Product {
  stock: number;
  visible: boolean;
}

/** Live catalogue from Supabase (only active products; RLS hides the rest). */
export function useStoreProducts(): { products: StoreProduct[]; ready: boolean; error: string | null } {
  const [state, setState] = useState<{ products: StoreProduct[]; ready: boolean; error: string | null }>({
    products: fallbackProducts.map((p) => ({ ...p, stock: 99, visible: true })),
    ready: false,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;
    supabase
      .from("products")
      .select(PUBLIC_PRODUCT_COLUMNS)
      .eq("active", true)
      .order("added_order")
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error || !data) {
          setState((s) => ({ ...s, ready: true, error: "Couldn't load the latest menu." }));
        } else {
          setState({ products: (data as ProductRow[]).map(rowToProduct), ready: true, error: null });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
