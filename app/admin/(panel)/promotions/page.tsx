"use client";

import { use, useState } from "react";
import { PiTrash } from "react-icons/pi";
import { useAdmin } from "@/context/AdminContext";
import { Coupon, PromoEvent } from "@/lib/adminData";
import { ButtonGold, DarkInput, PageTitle, Panel, Pill, Td, Th } from "../ui";

const blankCoupon: Coupon = {
  code: "",
  type: "percent",
  value: 10,
  used: 0,
  limit: 100,
  perUser: 1,
  minOrder: 0,
  start: new Date().toISOString().slice(0, 10),
  expiry: "",
  active: true,
};

function couponState(c: Coupon) {
  const today = new Date().toISOString().slice(0, 10);
  if (c.used >= c.limit) return { label: "Limit", tone: "danger" as const };
  if (c.expiry && c.expiry < today) return { label: "Expired", tone: "neutral" as const };
  if (!c.active) return { label: "Paused", tone: "neutral" as const };
  return { label: "Active", tone: "success" as const };
}

export default function AdminPromotionsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab: initialTab } = use(searchParams);
  const [tab, setTab] = useState<"coupons" | "events">(initialTab === "events" ? "events" : "coupons");

  return (
    <>
      <PageTitle title="Promotions" subtitle="Manage and track seasonal campaigns, codes, and member events" />
      <div className="flex gap-10 mb-6" role="tablist">
        {(["coupons", "events"] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`font-montserrat font-semibold text-xl md:text-2xl tracking-[0.15em] uppercase ${tab === t ? "text-cookie underline underline-offset-8" : "text-white"}`}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === "coupons" ? <Coupons /> : <Events />}
    </>
  );
}

function Coupons() {
  const { coupons, saveCoupon, deleteCoupon } = useAdmin();
  const [form, setForm] = useState<Coupon>(coupons[0] ?? blankCoupon);
  const [original, setOriginal] = useState<string | undefined>(coupons[0]?.code);
  const [msg, setMsg] = useState("");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const code = form.code.trim().toUpperCase();
    if (!code) return setMsg("Code is required.");
    if (code !== original && coupons.some((c) => c.code === code)) return setMsg("That code already exists.");
    if (form.value <= 0) return setMsg("Value must be more than 0.");
    const err = await saveCoupon({ ...form, code }, original);
    if (err) return setMsg(err);
    setOriginal(code);
    setMsg("Saved ✓ — customers can use this code at checkout.");
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] xl:grid-cols-[1fr_360px] gap-6 items-start">
      <Panel>
        <div className="flex justify-between items-center p-4">
          <h2 className="font-montserrat font-semibold text-xl tracking-wider">Coupon Codes</h2>
          <ButtonGold
            onClick={() => {
              setForm(blankCoupon);
              setOriginal(undefined);
              setMsg("");
            }}
          >
            + New code
          </ButtonGold>
        </div>
        <div className="relative overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#2a2a2a]">
              <tr>
                <Th>Code</Th>
                <Th>Discount</Th>
                <Th>Usage</Th>
                <Th>Expiration</Th>
                <Th>Status</Th>
                <Th>
                  <span className="sr-only">Actions</span>
                </Th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((c, i) => {
                const st = couponState(c);
                return (
                  <tr
                    key={c.code}
                    onClick={() => {
                      setForm(c);
                      setOriginal(c.code);
                      setMsg("");
                    }}
                    className={`cursor-pointer ${original === c.code ? "outline outline-1 outline-cookie" : ""} ${i % 2 ? "bg-[#3f3f3f]" : "bg-[#4a4a4a]"}`}
                  >
                    <Td>{c.code}</Td>
                    <Td>{c.type === "percent" ? `${c.value}%` : `$${c.value} off`}</Td>
                    <Td className="text-white/60">
                      {c.used}/{c.limit}
                    </Td>
                    <Td>{c.expiry || "None"}</Td>
                    <Td>
                      <Pill tone={st.tone}>{st.label}</Pill>
                    </Td>
                    <Td>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteCoupon(c.code);
                        }}
                        aria-label={`Delete ${c.code}`}
                        className="text-lg hover:text-red-400"
                      >
                        <PiTrash />
                      </button>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel className="p-5">
        <form onSubmit={save} className="space-y-4 font-sans">
          <h2 className="font-montserrat font-semibold text-xl tracking-wider border-b border-white/20 pb-2">
            {original ? "Edit Coupon" : "New Coupon"}
          </h2>
          <label className="block text-sm font-semibold tracking-wider">
            Coupon Code
            <DarkInput value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="LAYRD2026" />
          </label>
          <div className="grid grid-cols-[1fr_100px] gap-3">
            <label className="block text-sm font-semibold tracking-wider">
              Discount Type
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as Coupon["type"] })}
                className="w-full h-10 bg-[#2a2a2a] border border-cookie rounded-sm px-3 font-serif text-sm"
              >
                <option value="percent">Percentage (%)</option>
                <option value="fixed">Fixed ($)</option>
              </select>
            </label>
            <label className="block text-sm font-semibold tracking-wider">
              Value
              <DarkInput type="number" min={0} value={form.value} onChange={(e) => setForm({ ...form, value: Number(e.target.value) })} />
            </label>
          </div>
          <label className="flex items-start gap-3 border border-white/20 rounded-sm p-3 cursor-pointer">
            <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="accent-[#c98e55] size-4 mt-1" />
            <span>
              <span className="font-semibold">Active</span>
              <span className="block font-serif text-xs text-white/70">Coupon code will be available to users to apply for discounts</span>
            </span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-semibold tracking-wider">
              Min Order ($)
              <DarkInput type="number" min={0} value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: Number(e.target.value) })} />
            </label>
            <label className="block text-xs font-semibold tracking-wider">
              Usage Limit
              <DarkInput type="number" min={1} value={form.limit} onChange={(e) => setForm({ ...form, limit: Number(e.target.value) })} />
            </label>
            </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-semibold tracking-wider">
              Start
              <DarkInput type="date" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} />
            </label>
            <label className="block text-xs font-semibold tracking-wider">
              Expiry
              <DarkInput type="date" value={form.expiry} onChange={(e) => setForm({ ...form, expiry: e.target.value })} />
            </label>
          </div>
          {msg && <p className={`text-sm ${msg.startsWith("Saved") ? "text-green-400" : "text-red-400"}`}>{msg}</p>}
          <ButtonGold type="submit" className="w-full">
            SAVE CHANGES
          </ButtonGold>
        </form>
      </Panel>
    </div>
  );
}

function Events() {
  const { events, saveEvent, deleteEvent } = useAdmin();
  const [form, setForm] = useState<PromoEvent>({ id: "", name: "", date: "", description: "", status: "Upcoming" });
  const [msg, setMsg] = useState("");

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] xl:grid-cols-[1fr_360px] gap-6 items-start">
      <Panel>
        <h2 className="font-montserrat font-semibold text-xl tracking-wider p-4">Member Events</h2>
        <ul className="divide-y divide-white/10">
          {events.length === 0 && <li className="p-4 font-serif text-white/60">No events yet.</li>}
          {events.map((ev) => (
            <li key={ev.id} className="p-4 flex flex-wrap justify-between gap-3">
              <div>
                <p className="font-serif font-semibold text-lg">{ev.name}</p>
                <p className="font-serif text-sm text-white/70">{ev.description}</p>
              </div>
              <div className="text-right">
                <p className="font-montserrat text-sm">{ev.date}</p>
                <select
                  value={ev.status}
                  onChange={(e) => saveEvent({ ...ev, status: e.target.value as PromoEvent["status"] })}
                  aria-label={`Status for ${ev.name}`}
                  className="mt-1 bg-[#2a2a2a] border border-cookie/60 rounded-sm px-2 py-1 text-xs"
                >
                  <option>Upcoming</option>
                  <option>Live</option>
                  <option>Ended</option>
                </select>
                <button
                  type="button"
                  onClick={() => confirm(`Delete "${ev.name}"?`) && deleteEvent(ev.id)}
                  className="block ml-auto mt-2 text-xs text-red-400 underline"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel className="p-5">
        <form
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!form.name.trim() || !form.date) return setMsg("Name and date are required.");
            await saveEvent({ ...form, id: "new" });
            setForm({ id: "", name: "", date: "", description: "", status: "Upcoming" });
            setMsg("Event added ✓");
          }}
        >
          <h2 className="font-montserrat font-semibold text-xl tracking-wider border-b border-white/20 pb-2">New Event</h2>
          <label className="block text-sm font-semibold tracking-wider">
            Name
            <DarkInput value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <label className="block text-sm font-semibold tracking-wider">
            Date
            <DarkInput type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </label>
          <label className="block text-sm font-semibold tracking-wider">
            Description
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="w-full bg-[#2a2a2a] border border-cookie rounded-sm px-3 py-2 font-serif text-sm"
            />
          </label>
          {msg && <p className={`text-sm ${msg.endsWith("✓") ? "text-green-400" : "text-red-400"}`}>{msg}</p>}
          <ButtonGold type="submit" className="w-full">
            ADD EVENT
          </ButtonGold>
        </form>
      </Panel>
    </div>
  );
}
