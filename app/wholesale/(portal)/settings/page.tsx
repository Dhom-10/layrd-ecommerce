"use client";

import { useCallback, useEffect, useState } from "react";
import { PiTrash } from "react-icons/pi";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { friendlyError } from "@/lib/mappers";
import ChangePassword from "@/app/components/ChangePassword";
import { Switch } from "@/app/admin/(panel)/ui";

/** Wholesale "Account settings" (Figma: Wholesale Settings) — saved to the partner's profile in Supabase. */

type Tab = "profile" | "addresses" | "payment" | "security";
type Notifications = { orders: boolean; offers: boolean; delivery: boolean };
type Address = { label: string; address: string };
type Schedule = { every: string; day: string; cans: number };

const TABS: { key: Tab; label: string }[] = [
  { key: "profile", label: "Business Profile" },
  { key: "addresses", label: "Delivery Addresses" },
  { key: "payment", label: "Payment Method" },
  { key: "security", label: "Security" },
];

const field = "mt-1.5 w-full h-10 bg-adm-bg border border-adm-line-strong rounded-md px-3 font-serif text-sm normal-case tracking-normal text-adm-fg outline-none focus:border-cookie focus:ring-2 focus:ring-cookie/25 transition-colors";
const fieldLabel = "block font-montserrat text-[11px] font-medium tracking-[0.15em] uppercase text-adm-muted";

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <div className="h-12 rounded-lg border border-adm-line px-4 flex items-center justify-between font-serif text-sm normal-case tracking-normal text-adm-fg">
      {label}
      <Switch on={on} onChange={onChange} label={label} />
    </div>
  );
}

export default function WholesaleSettings() {
  const { user, updateUser } = useAuth();
  const [tab, setTab] = useState<Tab>("profile");
  const [profile, setProfile] = useState({ company: "", name: "", email: "", phone: "", address: "" });
  const [notifications, setNotifications] = useState<Notifications>({ orders: true, offers: true, delivery: true });
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [schedule, setSchedule] = useState<Schedule>({ every: "2 weeks", day: "Tuesday", cans: 150 });
  const [payment, setPayment] = useState<"card" | "invoice">("card");
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from("profiles")
      .select("business_name, full_name, business_email, phone, address, notifications, delivery_addresses, delivery_schedule, payment_preference")
      .eq("id", user.id)
      .maybeSingle();
    if (!data) return;
    setProfile({
      company: data.business_name ?? "",
      name: data.full_name ?? "",
      email: data.business_email ?? user.email,
      phone: data.phone ?? "",
      address: data.address ?? "",
    });
    if (data.notifications) setNotifications(data.notifications);
    setAddresses(data.delivery_addresses ?? []);
    if (data.delivery_schedule) setSchedule(data.delivery_schedule);
    setPayment(data.payment_preference ?? "card");
  }, [user]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load saved settings from Supabase
    load();
  }, [load]);

  async function save() {
    if (!user) return;
    if (!profile.company.trim() || !profile.name.trim()) return setStatus({ ok: false, text: "Business name and contact person are required." });
    if (profile.email && !/^\S+@\S+\.\S+$/.test(profile.email)) return setStatus({ ok: false, text: "Enter a valid business e-mail." });
    if (addresses.some((a) => !a.address.trim())) return setStatus({ ok: false, text: "Fill in or remove empty delivery addresses." });
    if (!(schedule.cans >= 1)) return setStatus({ ok: false, text: "Cans per delivery must be at least 1." });
    setBusy(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        business_name: profile.company.trim(),
        business_email: profile.email.trim() || null,
        notifications,
        delivery_addresses: addresses.map((a) => ({ label: a.label.trim() || "Location", address: a.address.trim() })),
        delivery_schedule: schedule,
        payment_preference: payment,
      })
      .eq("id", user.id);
    const err = error ? friendlyError(error) : await updateUser({ name: profile.name.trim(), phone: profile.phone.trim(), address: profile.address.trim() });
    setBusy(false);
    setStatus(err ? { ok: false, text: err } : { ok: true, text: "Saved ✓" });
    if (!err) setTimeout(() => setStatus(null), 2500);
  }

  const heading = TABS.find((t) => t.key === tab)!.label;

  return (
    <>
      <h1 className="font-sans font-semibold text-2xl md:text-[26px] tracking-[0.18em] uppercase text-adm-title">Account settings</h1>
      <p className="font-serif italic text-base md:text-lg text-adm-muted mt-1">Business details, delivery, payment and security</p>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[250px_minmax(0,1fr)] gap-6 items-start">
        <nav className="bg-adm-surface border border-adm-line rounded-xl p-2 flex lg:flex-col gap-1 overflow-x-auto lg:sticky lg:top-24" aria-label="Settings sections">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              aria-current={tab === t.key ? "page" : undefined}
              className={`text-left whitespace-nowrap rounded-lg px-3 h-10 text-[13px] tracking-wide transition-colors ${
                tab === t.key ? "bg-cookie/15 text-adm-accent" : "text-adm-muted hover:bg-adm-raised hover:text-adm-fg"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <section className="bg-adm-surface border border-adm-line rounded-xl p-6 md:p-8">
          <div className="flex flex-wrap justify-between items-start gap-4 mb-8">
            <div>
              <h2 className="font-sans font-semibold text-sm tracking-[0.15em] uppercase text-adm-title">{heading}</h2>
              {tab === "profile" && <p className="font-serif italic text-sm text-adm-muted mt-1">This info appears on invoices and deliveries</p>}
            </div>
            {tab !== "security" && (
              <div className="flex items-center gap-4">
                {status && <p className={`rounded-lg px-3 py-1.5 text-xs ${status.ok ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"}`}>{status.text}</p>}
                <button onClick={save} disabled={busy} className="bg-cookie text-black font-medium rounded-md px-6 h-10 text-sm hover:bg-cream transition-colors disabled:opacity-60">
                  {busy ? "Saving…" : "Save Changes"}
                </button>
              </div>
            )}
          </div>

          {tab === "profile" && (
            <div className="grid sm:grid-cols-2 gap-x-10 gap-y-8">
              <label className={fieldLabel}>
                Business name
                <input value={profile.company} onChange={(e) => setProfile({ ...profile, company: e.target.value })} className={field} />
              </label>
              <label className={fieldLabel}>
                Contact person
                <input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className={field} />
              </label>
              <label className={fieldLabel}>
                Business e-mail
                <input type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} className={field} />
              </label>
              <label className={fieldLabel}>
                Phone
                <input type="tel" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className={field} />
              </label>
              <label className={`${fieldLabel} sm:col-span-2`}>
                Primary delivery address
                <input value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} className={field} />
              </label>
              <div className="sm:col-span-2 space-y-4">
                <p className={fieldLabel}>Notifications</p>
                <Toggle label="Order status updates" on={notifications.orders} onChange={(v) => setNotifications({ ...notifications, orders: v })} />
                <Toggle label="New wholesale pricing & offers" on={notifications.offers} onChange={(v) => setNotifications({ ...notifications, offers: v })} />
                <Toggle label="Delivery reminders" on={notifications.delivery} onChange={(v) => setNotifications({ ...notifications, delivery: v })} />
              </div>
            </div>
          )}

          {tab === "addresses" && (
            <div className="space-y-6">
              <p className="font-serif text-sm text-adm-muted">Primary: {profile.address || "not set — add it under Business Profile"}</p>
              {addresses.map((a, i) => (
                <div key={i} className="grid sm:grid-cols-[180px_1fr_auto] gap-4 items-end">
                  <label className={fieldLabel}>
                    Label
                    <input value={a.label} onChange={(e) => setAddresses(addresses.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} className={field} placeholder="Second location" />
                  </label>
                  <label className={fieldLabel}>
                    Address
                    <input value={a.address} onChange={(e) => setAddresses(addresses.map((x, j) => (j === i ? { ...x, address: e.target.value } : x)))} className={field} />
                  </label>
                  <button onClick={() => setAddresses(addresses.filter((_, j) => j !== i))} aria-label="Remove address" className="size-10 rounded-lg flex items-center justify-center text-xl text-adm-muted hover:bg-red-500/15 hover:text-red-500 transition-colors">
                    <PiTrash />
                  </button>
                </div>
              ))}
              <button onClick={() => setAddresses([...addresses, { label: "", address: "" }])} className="text-sm text-adm-accent hover:underline underline-offset-4">
                + Add delivery address
              </button>

              <div className="border-t border-adm-line pt-6 grid sm:grid-cols-3 gap-6">
                <p className={`${fieldLabel} sm:col-span-3`}>Recurring order schedule</p>
                <label className={fieldLabel}>
                  Every
                  <select value={schedule.every} onChange={(e) => setSchedule({ ...schedule, every: e.target.value })} className={field}>
                    {["week", "2 weeks", "month"].map((v) => (
                      <option key={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={fieldLabel}>
                  Delivery day
                  <select value={schedule.day} onChange={(e) => setSchedule({ ...schedule, day: e.target.value })} className={field}>
                    {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((v) => (
                      <option key={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={fieldLabel}>
                  Cans per delivery
                  <input type="number" min={1} step={10} value={schedule.cans} onChange={(e) => setSchedule({ ...schedule, cans: Number(e.target.value) })} className={field} />
                </label>
              </div>
            </div>
          )}

          {tab === "payment" && (
            <div className="space-y-4 max-w-xl">
              {(
                [
                  { key: "card", title: "Card at checkout", text: "Pay securely by card through Stripe when you place each order. We never store your card details." },
                  { key: "invoice", title: "Invoice (net 30)", text: "Receive an invoice with each delivery. Our team confirms approval by e-mail before it starts." },
                ] as const
              ).map((o) => (
                <button
                  key={o.key}
                  onClick={() => setPayment(o.key)}
                  aria-pressed={payment === o.key}
                  className={`w-full text-left rounded-xl border p-4 transition-all hover:-translate-y-0.5 ${payment === o.key ? "border-cookie bg-cookie/10 shadow-[0_10px_24px_-16px_rgba(201,142,85,0.8)]" : "border-adm-line hover:border-cookie/50"}`}
                >
                  <p className="font-semibold tracking-wider flex items-center justify-between">{o.title}<span className={`size-5 rounded-full flex items-center justify-center text-xs ${payment === o.key ? "bg-cookie text-black" : "border border-adm-line-strong"}`}>{payment === o.key ? "✓" : ""}</span></p>
                  <p className="font-serif text-sm text-adm-muted mt-1">{o.text}</p>
                </button>
              ))}
            </div>
          )}

          {tab === "security" && (
            <div className="space-y-6">
              <p className="font-serif text-sm text-adm-muted">Signed in as {user?.email}</p>
              <div className="max-w-sm">
                <ChangePassword admin />
              </div>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
