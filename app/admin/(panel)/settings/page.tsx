"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PiStorefront, PiTruck, PiPaintBrush, PiLockKey, PiSignOut, PiMoon, PiSun, PiCheck, PiArrowCounterClockwise } from "react-icons/pi";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { friendlyError } from "@/lib/mappers";
import { money } from "@/lib/adminData";
import { useStoreSettings } from "@/lib/useStoreSettings";
import ChangePassword from "@/app/components/ChangePassword";
import { useAdminTheme } from "../AdminShell";
import { ButtonGold, PageTitle, Panel } from "../ui";

type StoreForm = { name: string; email: string; pickup: string; tax: string; shipping: string; freeOver: string };
const empty: StoreForm = { name: "", email: "", pickup: "", tax: "", shipping: "", freeOver: "" };
const labelCls = "block font-montserrat text-[11px] font-medium uppercase tracking-[0.15em] text-adm-muted";

/** Text field with an optional $ / % sign inside it. */
function Field({
  label,
  value,
  onChange,
  type = "text",
  prefix,
  suffix,
  hint,
  className = "",
  step,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  prefix?: string;
  suffix?: string;
  hint?: string;
  className?: string;
  step?: string;
}) {
  return (
    <label className={`${labelCls} ${className}`}>
      {label}
      <span className="mt-1.5 flex items-center h-10 bg-adm-bg border border-adm-line-strong rounded-md focus-within:border-cookie focus-within:ring-2 focus-within:ring-cookie/25 transition-colors">
        {prefix && <span className="pl-3 font-montserrat text-sm text-adm-muted normal-case">{prefix}</span>}
        <input
          type={type}
          step={step}
          min={type === "number" ? 0 : undefined}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 min-w-0 h-full bg-transparent px-3 font-serif text-sm normal-case tracking-normal text-adm-fg outline-none"
        />
        {suffix && <span className="pr-3 font-montserrat text-sm text-adm-muted normal-case">{suffix}</span>}
      </span>
      {hint && <span className="block mt-1 font-serif text-xs normal-case tracking-normal text-adm-muted">{hint}</span>}
    </label>
  );
}

function Section({ icon, title, desc, children }: { icon: React.ReactNode; title: string; desc: string; children: React.ReactNode }) {
  return (
    <Panel className="p-5 md:p-6">
      <div className="flex items-start gap-3 mb-5">
        <span className="size-10 shrink-0 rounded-xl bg-cookie/15 text-adm-accent text-xl flex items-center justify-center" aria-hidden="true">
          {icon}
        </span>
        <div>
          <h2 className="font-sans font-semibold text-sm tracking-[0.15em] uppercase text-adm-title">{title}</h2>
          <p className="font-serif text-sm text-adm-muted mt-0.5">{desc}</p>
        </div>
      </div>
      {children}
    </Panel>
  );
}

/** Mini mock-up of the admin in dark or light, used as the theme picker. */
function ThemeCard({ dark, active, onClick }: { dark: boolean; active: boolean; onClick: () => void }) {
  const c = dark
    ? { bg: "#141414", side: "#1a1a1a", card: "#202020", line: "rgba(255,255,255,0.1)" }
    : { bg: "#f7f1e9", side: "#fffaf4", card: "#ffffff", line: "rgba(28,28,28,0.1)" };
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`group text-left rounded-xl border-2 p-2 transition-all duration-300 hover:-translate-y-1 ${active ? "border-cookie shadow-[0_12px_30px_-14px_rgba(201,142,85,0.7)]" : "border-adm-line hover:border-cookie/50"}`}
    >
      <div className="h-24 rounded-lg overflow-hidden flex" style={{ background: c.bg }} aria-hidden="true">
        <div className="w-1/4 p-1.5 space-y-1" style={{ background: c.side, borderRight: `1px solid ${c.line}` }}>
          <div className="h-1.5 w-3/4 rounded-full bg-[#c98e55]" />
          <div className="h-1.5 rounded-full" style={{ background: c.line }} />
          <div className="h-1.5 rounded-full" style={{ background: c.line }} />
          <div className="h-1.5 rounded-full" style={{ background: c.line }} />
        </div>
        <div className="flex-1 p-2 grid grid-cols-2 gap-1.5 content-start">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-8 rounded-md p-1" style={{ background: c.card, border: `1px solid ${c.line}` }}>
              <div className="h-1 w-1/2 rounded-full bg-[#c98e55]/70" />
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between px-1 pt-2">
        <span className="flex items-center gap-2 font-montserrat text-sm">
          {dark ? <PiMoon aria-hidden="true" /> : <PiSun aria-hidden="true" />}
          {dark ? "Dark" : "Light"}
        </span>
        <span className={`size-5 rounded-full flex items-center justify-center text-xs transition-all ${active ? "bg-cookie text-black scale-100" : "border border-adm-line-strong scale-90"}`}>
          {active && <PiCheck aria-hidden="true" />}
        </span>
      </div>
    </button>
  );
}

export default function AdminSettingsPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const { light, setLight } = useAdminTheme();
  const current = useStoreSettings();
  const [store, setStore] = useState<StoreForm>(empty);
  const [saved, setSaved] = useState<StoreForm>(empty);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [sample, setSample] = useState(40);

  useEffect(() => {
    const loaded = {
      name: current.store_name,
      email: current.contact_email,
      pickup: current.pickup_address,
      tax: String(Math.round(current.tax_rate * 10000) / 100),
      shipping: String(current.delivery_fee),
      freeOver: String(current.free_delivery_over),
    };
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fill the form once settings load
    setStore(loaded);
    setSaved(loaded);
  }, [current]);

  const set = (k: keyof StoreForm) => (v: string) => {
    setStore((s) => ({ ...s, [k]: v }));
    setStatus(null);
  };
  const dirty = (Object.keys(store) as (keyof StoreForm)[]).some((k) => store[k] !== saved[k]);

  async function onSubmit(e?: React.FormEvent) {
    e?.preventDefault();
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
    if (error) return setStatus({ ok: false, text: friendlyError(error) });
    setSaved(store);
    setStatus({ ok: true, text: "Saved ✓ — checkout uses the new values right away." });
  }

  // Live example of what a customer pays with these numbers
  const taxRate = Math.max(0, Number(store.tax) || 0) / 100;
  const fee = Math.max(0, Number(store.shipping) || 0);
  const freeOver = Math.max(0, Number(store.freeOver) || 0);
  const freeDelivery = freeOver > 0 && sample >= freeOver;
  const delivery = freeDelivery ? 0 : fee;
  const tax = sample * taxRate;
  const toFree = freeOver > 0 ? Math.max(0, freeOver - sample) : 0;
  const initials = (user?.name ?? "A")
    .split(" ")
    .map((w: string) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <PageTitle title="Settings" subtitle="Store details, checkout numbers, and your account" />

      <div className="grid grid-cols-[minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start pb-20">
        <form className="space-y-6" onSubmit={onSubmit}>
          <Section icon={<PiStorefront />} title="Store profile" desc="Shown on receipts, order e-mails, and the pickup page.">
            <div className="grid grid-cols-[minmax(0,1fr)] sm:grid-cols-2 gap-4">
              <Field label="Store name" value={store.name} onChange={set("name")} />
              <Field label="Contact email" type="email" value={store.email} onChange={set("email")} />
              <Field label="Pickup address" value={store.pickup} onChange={set("pickup")} className="sm:col-span-2" hint="Where customers collect pickup orders." />
            </div>
          </Section>

          <Section icon={<PiTruck />} title="Checkout and delivery" desc="Used to work out tax and delivery at checkout.">
            <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_280px] gap-6">
              <div className="grid grid-cols-[minmax(0,1fr)] sm:grid-cols-3 lg:grid-cols-1 gap-4">
                <Field label="Tax rate" type="number" step="0.01" suffix="%" value={store.tax} onChange={set("tax")} />
                <Field label="Delivery fee" type="number" step="0.01" prefix="$" value={store.shipping} onChange={set("shipping")} />
                <Field label="Free delivery over" type="number" step="1" prefix="$" value={store.freeOver} onChange={set("freeOver")} hint="Set 0 to always charge delivery." />
              </div>

              <div className="rounded-xl border border-dashed border-cookie/40 bg-cookie/[0.05] p-4">
                <p className="font-montserrat text-[11px] font-medium uppercase tracking-[0.15em] text-adm-accent">Live preview</p>
                <label className="block mt-3">
                  <span className="flex justify-between font-montserrat text-xs text-adm-muted">
                    Example cart <span className="text-adm-fg font-semibold tabular-nums">{money(sample)}</span>
                  </span>
                  <input
                    type="range"
                    min={5}
                    max={150}
                    step={5}
                    value={sample}
                    onChange={(e) => setSample(Number(e.target.value))}
                    className="w-full mt-2 accent-[#c98e55] cursor-pointer"
                    aria-label="Example cart total"
                  />
                </label>
                <dl className="mt-3 space-y-1.5 font-serif text-sm">
                  <div className="flex justify-between">
                    <dt className="text-adm-muted">Subtotal</dt>
                    <dd className="tabular-nums">{money(sample)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-adm-muted">Tax ({store.tax || 0}%)</dt>
                    <dd className="tabular-nums">{money(tax)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-adm-muted">Delivery</dt>
                    <dd className={`tabular-nums ${freeDelivery ? "text-green-500 font-semibold" : ""}`}>{freeDelivery ? "Free" : money(delivery)}</dd>
                  </div>
                  <div className="flex justify-between border-t border-adm-line pt-2 mt-2 font-sans font-semibold text-base">
                    <dt>Total</dt>
                    <dd className="tabular-nums">{money(sample + tax + delivery)}</dd>
                  </div>
                </dl>
                {freeOver > 0 && (
                  <div className="mt-3">
                    <div className="h-1.5 rounded-full bg-adm-raised overflow-hidden">
                      <div className="h-full rounded-full bg-cookie transition-all duration-300" style={{ width: `${Math.min(100, (sample / freeOver) * 100)}%` }} />
                    </div>
                    <p className="font-montserrat text-[11px] text-adm-muted mt-1.5">{freeDelivery ? "This cart gets free delivery 🎉" : `${money(toFree)} more for free delivery`}</p>
                  </div>
                )}
              </div>
            </div>
          </Section>

          {status && (
            <p className={`rounded-lg px-4 py-3 text-sm font-serif ${status.ok ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"}`} role="status">
              {status.text}
            </p>
          )}

          <Section icon={<PiPaintBrush />} title="Appearance" desc="How the admin looks on this device.">
            <div className="grid grid-cols-2 gap-4 max-w-md">
              <ThemeCard dark active={!light} onClick={() => setLight(false)} />
              <ThemeCard dark={false} active={light} onClick={() => setLight(true)} />
            </div>
          </Section>
        </form>

        <div className="space-y-6 xl:sticky xl:top-24">
          <Panel className="p-5 md:p-6">
            <div className="flex items-center gap-4">
              <span className="size-14 rounded-2xl bg-cookie text-black font-sans font-semibold text-xl flex items-center justify-center" aria-hidden="true">
                {initials}
              </span>
              <div className="min-w-0">
                <p className="font-sans font-semibold tracking-wide truncate">{user?.name}</p>
                <p className="font-serif text-sm text-adm-muted truncate">{user?.email}</p>
                <span className="inline-block mt-1 rounded-full bg-cookie/15 text-adm-accent px-2 py-0.5 font-montserrat text-[11px] font-medium">Administrator</span>
              </div>
            </div>
            <button
              type="button"
              onClick={async () => {
                await logout();
                router.push("/wholesale/login");
              }}
              className="mt-5 w-full h-10 rounded-md border border-red-500/30 text-red-500 font-montserrat text-sm flex items-center justify-center gap-2 hover:bg-red-500/10 transition-colors"
            >
              <PiSignOut aria-hidden="true" /> Sign out
            </button>
          </Panel>

          <Section icon={<PiLockKey />} title="Password" desc="At least 8 characters.">
            <ChangePassword admin />
          </Section>
        </div>
      </div>

      {/* Save bar slides up when there are unsaved changes */}
      <div
        className={`fixed bottom-4 left-1/2 lg:left-[calc(50%+124px)] -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-xl transition-all duration-300 ease-out ${
          dirty ? "translate-y-0 opacity-100" : "translate-y-24 opacity-0 pointer-events-none"
        }`}
        aria-hidden={!dirty}
      >
        <div className="flex items-center gap-3 rounded-xl border border-adm-line-strong bg-adm-surface/95 backdrop-blur px-4 py-3 shadow-2xl">
          <span className="size-2 rounded-full bg-cookie animate-pulse" aria-hidden="true" />
          <p className="flex-1 font-montserrat text-sm">You have unsaved changes</p>
          <button
            type="button"
            onClick={() => {
              setStore(saved);
              setStatus(null);
            }}
            className="h-9 px-3 rounded-md font-montserrat text-sm text-adm-muted hover:bg-adm-raised hover:text-adm-fg flex items-center gap-1.5 transition-colors"
          >
            <PiArrowCounterClockwise aria-hidden="true" /> Discard
          </button>
          <ButtonGold type="button" onClick={() => onSubmit()} disabled={busy} className="h-9">
            {busy ? "Saving…" : "Save"}
          </ButtonGold>
        </div>
      </div>
    </>
  );
}
