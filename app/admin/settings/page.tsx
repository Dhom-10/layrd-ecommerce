"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { friendlyError } from "@/lib/mappers";
import { useStoreSettings } from "@/lib/useStoreSettings";
import ChangePassword from "@/app/components/ChangePassword";
import { ButtonGold, DarkInput, PageTitle, Panel } from "../ui";

export default function AdminSettingsPage() {
  const { user } = useAuth();
  const current = useStoreSettings();
  const [store, setStore] = useState({ name: "", email: "", pickup: "", tax: "", shipping: "", freeOver: "" });
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fill the form once settings load
    setStore({
      name: current.store_name,
      email: current.contact_email,
      pickup: current.pickup_address,
      tax: String(Math.round(current.tax_rate * 10000) / 100),
      shipping: String(current.delivery_fee),
      freeOver: String(current.free_delivery_over),
    });
  }, [current]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const tax = Number(store.tax);
    const fee = Number(store.shipping);
    const freeOver = Number(store.freeOver);
    if (!store.name.trim() || !/^\S+@\S+\.\S+$/.test(store.email)) return setStatus({ ok: false, text: "Enter a store name and a valid email." });
    if (!(tax >= 0 && tax < 50) || !(fee >= 0) || !(freeOver >= 0)) return setStatus({ ok: false, text: "Check the tax and delivery numbers." });
    setBusy(true);
    const { error } = await supabase
      .from("store_settings")
      .update({
        store_name: store.name.trim(),
        contact_email: store.email.trim(),
        pickup_address: store.pickup.trim(),
        tax_rate: tax / 100,
        delivery_fee: fee,
        free_delivery_over: freeOver,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);
    setBusy(false);
    setStatus(error ? { ok: false, text: friendlyError(error) } : { ok: true, text: "Saved ✓ — checkout uses the new values right away." });
  }

  return (
    <>
      <PageTitle title="Settings" subtitle="Store details used on receipts and checkout" />
      <div className="grid grid-cols-[minmax(0,1fr)] xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-6 items-start max-w-5xl">
        <Panel className="p-6">
          <form className="grid grid-cols-[minmax(0,1fr)] sm:grid-cols-2 gap-5" onSubmit={onSubmit}>
            <label className="block text-sm font-semibold tracking-wider">
              Store name
              <DarkInput value={store.name} onChange={(e) => setStore({ ...store, name: e.target.value })} />
            </label>
            <label className="block text-sm font-semibold tracking-wider">
              Contact email
              <DarkInput type="email" value={store.email} onChange={(e) => setStore({ ...store, email: e.target.value })} />
            </label>
            <label className="block text-sm font-semibold tracking-wider sm:col-span-2">
              Pickup address
              <DarkInput value={store.pickup} onChange={(e) => setStore({ ...store, pickup: e.target.value })} />
            </label>
            <label className="block text-sm font-semibold tracking-wider">
              Tax rate (%)
              <DarkInput type="number" step="0.01" min={0} value={store.tax} onChange={(e) => setStore({ ...store, tax: e.target.value })} />
            </label>
            <label className="block text-sm font-semibold tracking-wider">
              Delivery fee ($)
              <DarkInput type="number" step="0.01" min={0} value={store.shipping} onChange={(e) => setStore({ ...store, shipping: e.target.value })} />
            </label>
            <label className="block text-sm font-semibold tracking-wider">
              Free delivery over ($)
              <DarkInput type="number" step="1" min={0} value={store.freeOver} onChange={(e) => setStore({ ...store, freeOver: e.target.value })} />
            </label>
            <p className="sm:col-span-2 text-xs text-white/60 font-serif">Signed in as {user?.email}.</p>
            {status && <p className={`sm:col-span-2 text-sm ${status.ok ? "text-green-400" : "text-red-400"}`}>{status.text}</p>}
            <ButtonGold type="submit" disabled={busy} className="sm:col-span-2">
              {busy ? "Saving…" : "Save settings"}
            </ButtonGold>
          </form>
        </Panel>
        <Panel className="p-6">
          <ChangePassword dark />
        </Panel>
      </div>
    </>
  );
}
