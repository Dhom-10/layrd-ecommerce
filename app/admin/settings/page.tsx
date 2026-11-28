"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { ButtonGold, DarkInput, PageTitle, Panel } from "../ui";

export default function AdminSettingsPage() {
  const { user } = useAuth();
  const [store, setStore] = useState({ name: "LÄYRD", email: "hello@layrd.ca", pickup: "123 St. NE, Calgary, AB", tax: "5", shipping: "1.99" });
  const [saved, setSaved] = useState(false);

  return (
    <>
      <PageTitle title="Settings" subtitle="Store details used on receipts and checkout" />
      <Panel className="p-6 max-w-2xl">
        <form
          className="grid grid-cols-[minmax(0,1fr)] sm:grid-cols-2 gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
          }}
        >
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
            <DarkInput type="number" value={store.tax} onChange={(e) => setStore({ ...store, tax: e.target.value })} />
          </label>
          <label className="block text-sm font-semibold tracking-wider">
            Delivery fee ($)
            <DarkInput type="number" value={store.shipping} onChange={(e) => setStore({ ...store, shipping: e.target.value })} />
          </label>
          <p className="sm:col-span-2 text-xs text-white/60 font-serif">Signed in as {user?.email}. Tax and delivery fee changes need the backend to take effect.</p>
          <ButtonGold type="submit" className="sm:col-span-2">
            {saved ? "Saved ✓" : "Save settings"}
          </ButtonGold>
        </form>
      </Panel>
    </>
  );
}
