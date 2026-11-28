"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { friendlyError } from "@/lib/mappers";

export interface Release {
  id: number;
  name: string;
  image_url: string | null;
  release_at: string;
  details: string;
  distribution: string[];
  marketing: string[];
}

export const DISTRIBUTION = ["Online Store", "Wholesale", "Store Branch"];
export const MARKETING = ["Newsletter", "Text SMS", "Instagram"];

export function formatRelease(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("en-CA", {
    weekday: "long",
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/Edmonton",
  });
}

/** Product drops from the releases table (admins only, via RLS). */
export function useReleases() {
  const [releases, setReleases] = useState<Release[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(0);

  const reload = useCallback(async () => {
    const { data, error } = await supabase.from("releases").select("*").order("release_at");
    setError(error ? friendlyError(error) : null);
    setReleases((data as Release[]) ?? []);
    setNow(Date.now());
    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial load from Supabase
    reload();
  }, [reload]);

  async function save(r: Omit<Release, "id"> & { id?: number }) {
    const { id, ...row } = r;
    const { error } = id ? await supabase.from("releases").update(row).eq("id", id) : await supabase.from("releases").insert(row);
    if (error) return friendlyError(error);
    await reload();
    return null;
  }

  async function remove(id: number) {
    const { error } = await supabase.from("releases").delete().eq("id", id);
    if (error) return setError(friendlyError(error));
    await reload();
  }

  const upcoming = releases.filter((r) => new Date(r.release_at).getTime() > now);
  return { releases, upcoming, loading, error, save, remove };
}
