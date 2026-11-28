"use client";

import { useEffect, useState } from "react";
import { products as baseProducts } from "@/lib/data";
import { InventoryItem, seedInventory } from "@/lib/adminData";
import { Product } from "@/types/models";

export interface StoreProduct extends Product {
  stock: number;
  visible: boolean;
}

/**
 * Store catalogue including the admin's changes saved in this browser:
 * hidden products are removed, new products are added and stock is attached.
 */
export function useStoreProducts(): { products: StoreProduct[]; ready: boolean } {
  const [state, setState] = useState<{ custom: Product[]; inventory: InventoryItem[]; ready: boolean }>({
    custom: [],
    inventory: seedInventory,
    ready: false,
  });

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- localStorage is only available after mount */
    try {
      const saved = JSON.parse(localStorage.getItem("layrd-admin") ?? "null");
      setState({
        custom: saved?.customProducts ?? [],
        inventory: saved?.inventory ?? seedInventory,
        ready: true,
      });
    } catch {
      setState((s) => ({ ...s, ready: true }));
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const products = [...baseProducts, ...state.custom]
    .map((p) => {
      const inv = state.inventory.find((i) => i.productID === p.productID);
      return { ...p, stock: inv?.stock ?? 99, visible: inv?.visible ?? true };
    })
    .filter((p) => p.visible);
  return { products, ready: state.ready };
}
