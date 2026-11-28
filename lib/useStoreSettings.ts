"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export interface StoreSettings {
  store_name: string;
  contact_email: string;
  pickup_address: string;
  tax_rate: number;
  delivery_fee: number;
  free_delivery_over: number;
}

export const DEFAULT_SETTINGS: StoreSettings = {
  store_name: "LÄYRD",
  contact_email: "hello@layrd.ca",
  pickup_address: "1301 16 Ave NW, Calgary, AB T2M 0L4",
  tax_rate: 0.05,
  delivery_fee: 1.99,
  free_delivery_over: 75,
};

/** Tax, delivery fee etc. from the store_settings table (the same values place_order uses). */
export function useStoreSettings() {
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  useEffect(() => {
    supabase
      .from("store_settings")
      .select("store_name, contact_email, pickup_address, tax_rate, delivery_fee, free_delivery_over")
      .eq("id", 1)
      .maybeSingle()
      .then(({ data }) => {
        if (data)
          setSettings({
            ...data,
            tax_rate: Number(data.tax_rate),
            delivery_fee: Number(data.delivery_fee),
            free_delivery_over: Number(data.free_delivery_over),
          });
      });
  }, []);
  return settings;
}
