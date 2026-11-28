"use client";

import { useCallback, useEffect, useState } from "react";
import { PiTrash } from "react-icons/pi";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { friendlyError } from "@/lib/mappers";
import ChangePassword from "@/app/components/ChangePassword";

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

const field = "mt-2 w-full h-10 bg-white/25 rounded-full px-5 font-serif text-sm outline-none focus:ring-1 focus:ring-gold";
const fieldLabel = "block text-[11px] font-semibold tracking-[0.15em] uppercase";

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <div className="h-10 bg-white/25 rounded-full px-5 flex items-center justify-between font-serif text-sm">
      {label}
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => onChange(!on)}
        className={`w-12 h-6 rounded-full relative transition-colors ${on ? "bg-gold" : "bg-white/30"}`}
      >
        <span className={`absolute top-1 size-4 rounded-full bg-white transition-all ${on ? "left-7" : "left-1"}`} />
      </button>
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
      <h1 className="font-montserrat font-semibold text-3xl md:text-[40px] tracking-[0.1em]">Account settings</h1>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[250px_minmax(0,1fr)] gap-6 items-start">
        <nav className="bg-[#3f3f3f] border border-gold/60 rounded-sm p-4 flex lg:flex-col gap-2 overflow-x-auto" aria-label="Settings sections">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`text-left whitespace-nowrap rounded-full px-4 h-9 text-[11px] font-semibold tracking-[0.15em] uppercase ${
                tab === t.key ? "bg-gold text-white" : "hover:text-gold"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <section className="bg-[#3f3f3f] border border-white/20 rounded-sm p-6 md:p-8">
          <div className="flex flex-wrap justify-between items-start gap-4 mb-8">
            <div>
              <h2 className="text-sm font-semibold tracking-[0.2em] uppercase">{heading}</h2>
              {tab === "profile" && <p className="font-serif italic text-xs text-white/70 mt-1">This info appears on invoices and deliveries</p>}
            </div>
            {tab !== "security" && (
              <div className="flex items-center gap-4">
                {status && <p className={`text-xs ${status.ok ? "text-gold" : "text-red-400"}`}>{status.text}</p>}
                <button onClick={save} disabled={busy} className="bg-gold text-black rounded-sm px-10 h-9 text-sm tracking-wider disabled:opacity-60">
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
              <p className="font-serif text-sm text-white/80">Primary: {profile.address || "not set — add it under Business Profile"}</p>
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
                  <button onClick={() => setAddresses(addresses.filter((_, j) => j !== i))} aria-label="Remove address" className="h-10 text-xl hover:text-gold">
                    <PiTrash />
                  </button>
                </div>
              ))}
              <button onClick={() => setAddresses([...addresses, { label: "", address: "" }])} className="text-sm text-gold underline">
                + Add delivery address
              </button>

              <div className="border-t border-white/20 pt-6 grid sm:grid-cols-3 gap-6">
                <p className={`${fieldLabel} sm:col-span-3`}>Recurring order schedule</p>
                <label className={fieldLabel}>
                  Every
                  <select value={schedule.every} onChange={(e) => setSchedule({ ...schedule, every: e.target.value })} className={field}>
                    {["week", "2 weeks", "month"].map((v) => (
                      <option key={v} className="text-black">
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={fieldLabel}>
                  Delivery day
                  <select value={schedule.day} onChange={(e) => setSchedule({ ...schedule, day: e.target.value })} className={field}>
                    {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((v) => (
                      <option key={v} className="text-black">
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
                  className={`w-full text-left rounded-sm border p-4 ${payment === o.key ? "border-gold bg-gold/10" : "border-white/20"}`}
                >
                  <p className="font-semibold tracking-wider">{o.title}</p>
                  <p className="font-serif text-sm text-white/75 mt-1">{o.text}</p>
                </button>
              ))}
            </div>
          )}

          {tab === "security" && (
            <div className="space-y-6">
              <p className="font-serif text-sm">Signed in as {user?.email}</p>
              <ChangePassword dark />
            </div>
          )}
        </section>
      </div>
    </>
  );
}
