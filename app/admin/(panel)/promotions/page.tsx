"use client";

import { use, useState } from "react";
import { PiTrash, PiPlus, PiCopy, PiCheck, PiTicket, PiCalendarStar, PiPencilSimple } from "react-icons/pi";
import { useAdmin } from "@/context/AdminContext";
import { Coupon, PromoEvent } from "@/lib/adminData";
import { ButtonGold, DarkInput, PageTitle, Panel, PanelHeader, Pill, Segmented, StatCard, Switch, Td, Th } from "../ui";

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

const today = () => new Date().toISOString().slice(0, 10);

function couponState(c: Coupon) {
  if (c.used >= c.limit) return { label: "Limit", tone: "danger" as const };
  if (c.expiry && c.expiry < today()) return { label: "Expired", tone: "neutral" as const };
  if (!c.active) return { label: "Paused", tone: "neutral" as const };
  return { label: "Active", tone: "success" as const };
}

const discountText = (c: Pick<Coupon, "type" | "value">) => (c.type === "percent" ? `${c.value}% off` : `$${c.value} off`);
const niceDate = (d: string) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString("en-CA", { month: "short", day: "numeric", year: "numeric" }) : "No expiry");

const labelCls = "block font-montserrat text-[11px] font-medium uppercase tracking-[0.15em] text-adm-muted";

export default function AdminPromotionsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab: initialTab } = use(searchParams);
  const { coupons, events } = useAdmin();
  const [tab, setTab] = useState<"Coupons" | "Events">(initialTab === "events" ? "Events" : "Coupons");

  return (
    <>
      <PageTitle
        title="Promotions"
        subtitle="Manage and track seasonal campaigns, codes, and member events"
        actions={
          <div className="w-64">
            <Segmented
              label="Promotion type"
              options={["Coupons", "Events"] as const}
              value={tab}
              onChange={setTab}
              render={(t) => (
                <span className="inline-flex items-center gap-1.5">
                  {t === "Coupons" ? <PiTicket aria-hidden="true" /> : <PiCalendarStar aria-hidden="true" />}
                  {t}
                  <span className="opacity-70 tabular-nums">{t === "Coupons" ? coupons.length : events.length}</span>
                </span>
              )}
            />
          </div>
        }
      />
      {tab === "Coupons" ? <Coupons /> : <Events />}
    </>
  );
}

/** Live preview of the coupon, styled like a tear-off ticket. */
function CouponTicket({ c }: { c: Coupon }) {
  const st = couponState(c);
  return (
    <div className="relative flex rounded-xl overflow-hidden bg-cookie text-[#1c1c1c] shadow-[0_14px_30px_-18px_rgba(201,142,85,0.9)]">
      <div className="flex-1 p-4 min-w-0">
        <p className="font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] opacity-70">LÄYRD coupon</p>
        <p className="font-sans font-semibold text-3xl leading-tight mt-1">{discountText(c)}</p>
        <p className="font-serif italic text-xs mt-1 opacity-80">
          {c.minOrder > 0 ? `On orders over $${c.minOrder}` : "On any order"} · {c.expiry ? `until ${niceDate(c.expiry)}` : "no expiry"}
        </p>
      </div>
      <div className="relative w-36 shrink-0 border-l-2 border-dashed border-[#1c1c1c]/30 flex flex-col items-center justify-center gap-1 px-2 text-center">
        {/* punched holes */}
        <span className="absolute -top-2.5 -left-2.5 size-5 rounded-full bg-adm-surface" aria-hidden="true" />
        <span className="absolute -bottom-2.5 -left-2.5 size-5 rounded-full bg-adm-surface" aria-hidden="true" />
        <p className="font-montserrat font-bold text-xs tracking-wider leading-tight [overflow-wrap:anywhere]">{c.code || "CODE"}</p>
        <span className="font-montserrat text-[10px] font-semibold uppercase tracking-wider rounded-full bg-[#1c1c1c]/10 px-2 py-0.5">{st.label}</span>
      </div>
    </div>
  );
}

function CopyCode({ code }: { code: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        navigator.clipboard?.writeText(code).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1200);
        });
      }}
      aria-label={`Copy ${code}`}
      className={`size-7 rounded-md flex items-center justify-center transition-all ${done ? "text-green-500 bg-green-500/15" : "text-adm-muted opacity-0 group-hover:opacity-100 hover:bg-cookie/15 hover:text-adm-accent focus-visible:opacity-100"}`}
    >
      {done ? <PiCheck /> : <PiCopy />}
    </button>
  );
}

function Coupons() {
  const { coupons, saveCoupon, deleteCoupon } = useAdmin();
  const [form, setForm] = useState<Coupon>(coupons[0] ?? blankCoupon);
  const [original, setOriginal] = useState<string | undefined>(coupons[0]?.code);
  const [msg, setMsg] = useState("");
  const [filter, setFilter] = useState<"All" | "Active" | "Inactive">("All");
  const [soon] = useState(() => new Date(Date.now() + 14 * 86_400_000).toISOString().slice(0, 10));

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

  const startNew = () => {
    setForm(blankCoupon);
    setOriginal(undefined);
    setMsg("");
  };

  const activeCount = coupons.filter((c) => couponState(c).label === "Active").length;
  const redemptions = coupons.reduce((n, c) => n + c.used, 0);
  const expiringSoon = coupons.filter((c) => c.expiry && c.expiry >= today() && c.expiry <= soon).length;
  const shown = coupons.filter((c) => filter === "All" || (filter === "Active") === (couponState(c).label === "Active"));

  return (
    <>
      <div className="grid grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6 mb-6">
        <StatCard label="Active codes" value={String(activeCount)} icon={<PiTicket />} note={filter === "Active" ? "Filter on · click to clear" : "Show active only"} active={filter === "Active"} onClick={() => setFilter((f) => (f === "Active" ? "All" : "Active"))} />
        <StatCard label="Redemptions" value={String(redemptions)} icon={<PiCheck />} note="Times codes were used" />
        <StatCard label="Expiring soon" value={String(expiringSoon)} icon={<PiCalendarStar />} note="In the next 14 days" />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_380px] gap-6 items-start">
        <Panel className="overflow-hidden">
          <PanelHeader
            title="Coupon codes"
            action={
              <div className="flex items-center gap-3">
                <div className="hidden sm:block w-56">
                  <Segmented label="Filter coupons" options={["All", "Active", "Inactive"] as const} value={filter} onChange={setFilter} />
                </div>
                <ButtonGold onClick={startNew} className="inline-flex items-center gap-2 h-9">
                  <PiPlus aria-hidden="true" /> New code
                </ButtonGold>
              </div>
            }
          />
          <div className="relative overflow-x-auto">
            <table className="w-full">
              <thead className="bg-adm-raised/50 border-b border-adm-line">
                <tr>
                  <Th>Code</Th>
                  <Th>Discount</Th>
                  <Th>Usage</Th>
                  <Th>Expires</Th>
                  <Th>Status</Th>
                  <Th>
                    <span className="sr-only">Actions</span>
                  </Th>
                </tr>
              </thead>
              <tbody>
                {shown.length === 0 && (
                  <tr>
                    <Td className="italic text-adm-muted">No coupons here yet.</Td>
                  </tr>
                )}
                {shown.map((c, i) => {
                  const st = couponState(c);
                  const selected = original === c.code;
                  const pct = Math.min(100, (c.used / Math.max(1, c.limit)) * 100);
                  return (
                    <tr
                      key={c.code}
                      onClick={() => {
                        setForm(c);
                        setOriginal(c.code);
                        setMsg("");
                      }}
                      className={`group cursor-pointer transition-colors ${i ? "border-t border-adm-line" : ""} ${selected ? "bg-cookie/10 shadow-[inset_3px_0_0_var(--cookie)]" : "hover:bg-adm-raised/60"}`}
                    >
                      <Td>
                        <span className="flex items-center gap-1">
                          <span className="font-montserrat text-xs font-semibold tracking-wider rounded-md border border-dashed border-cookie/50 bg-cookie/10 text-adm-accent px-2 py-1">{c.code}</span>
                          <CopyCode code={c.code} />
                        </span>
                      </Td>
                      <Td className="font-semibold">{discountText(c)}</Td>
                      <Td>
                        <div className="w-28">
                          <p className="font-montserrat text-[11px] text-adm-muted tabular-nums">
                            {c.used} / {c.limit}
                          </p>
                          <div className="h-1.5 rounded-full bg-adm-raised mt-1 overflow-hidden">
                            <div className={`h-full rounded-full transition-all duration-500 ${pct >= 100 ? "bg-red-500" : pct > 75 ? "bg-yellow-500" : "bg-cookie"}`} style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      </Td>
                      <Td className="text-adm-muted">{niceDate(c.expiry)}</Td>
                      <Td>
                        <Pill tone={st.tone}>{st.label}</Pill>
                      </Td>
                      <Td>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (confirm(`Delete ${c.code}?`)) deleteCoupon(c.code);
                          }}
                          aria-label={`Delete ${c.code}`}
                          className="size-8 rounded-lg flex items-center justify-center text-lg text-adm-muted hover:bg-red-500/15 hover:text-red-500 transition-colors"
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

        <Panel className="p-5 xl:sticky xl:top-24">
          <form onSubmit={save} className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-sans font-semibold text-sm tracking-[0.15em] uppercase text-adm-title flex items-center gap-2">
                {original ? <PiPencilSimple aria-hidden="true" /> : <PiPlus aria-hidden="true" />}
                {original ? "Edit coupon" : "New coupon"}
              </h2>
              {original && (
                <button type="button" onClick={startNew} className="font-montserrat text-[11px] text-adm-accent hover:underline underline-offset-4">
                  + New instead
                </button>
              )}
            </div>

            <CouponTicket c={form} />

            <label className={labelCls}>
              Coupon code
              <DarkInput value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="LAYRD2026" className="mt-1.5 font-montserrat tracking-wider" />
            </label>
            <div className="grid grid-cols-[1fr_110px] gap-3 items-end">
              <div>
                <span className={labelCls}>Discount type</span>
                <div className="mt-1.5">
                  <Segmented
                    label="Discount type"
                    options={["percent", "fixed"] as const}
                    value={form.type}
                    onChange={(t) => setForm({ ...form, type: t })}
                    render={(t) => (t === "percent" ? "Percent %" : "Fixed $")}
                  />
                </div>
              </div>
              <label className={labelCls}>
                Value
                <DarkInput type="number" min={0} value={form.value} onChange={(e) => setForm({ ...form, value: Number(e.target.value) })} className="mt-1.5" />
              </label>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-lg border border-adm-line p-3">
              <span>
                <span className="block font-montserrat text-sm font-medium">Active</span>
                <span className="block font-serif text-xs text-adm-muted">Customers can apply this code at checkout</span>
              </span>
              <Switch on={form.active} onChange={(active) => setForm({ ...form, active })} label="Coupon active" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className={labelCls}>
                Min order ($)
                <DarkInput type="number" min={0} value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: Number(e.target.value) })} className="mt-1.5" />
              </label>
              <label className={labelCls}>
                Usage limit
                <DarkInput type="number" min={1} value={form.limit} onChange={(e) => setForm({ ...form, limit: Number(e.target.value) })} className="mt-1.5" />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className={labelCls}>
                Start
                <DarkInput type="date" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} className="mt-1.5" />
              </label>
              <label className={labelCls}>
                Expiry
                <DarkInput type="date" value={form.expiry} onChange={(e) => setForm({ ...form, expiry: e.target.value })} className="mt-1.5" />
              </label>
            </div>
            {msg && (
              <p className={`rounded-lg px-3 py-2 text-sm font-serif ${msg.startsWith("Saved") ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"}`}>{msg}</p>
            )}
            <ButtonGold type="submit" className="w-full">
              Save changes
            </ButtonGold>
          </form>
        </Panel>
      </div>
    </>
  );
}

const statusStyle: Record<PromoEvent["status"], string> = {
  Upcoming: "bg-cookie/15 text-adm-accent",
  Live: "bg-green-500/15 text-green-500",
  Ended: "bg-adm-raised text-adm-muted",
};

function Events() {
  const { events, saveEvent, deleteEvent } = useAdmin();
  const [form, setForm] = useState<PromoEvent>({ id: "", name: "", date: "", description: "", status: "Upcoming" });
  const [msg, setMsg] = useState("");
  const sorted = [...events].sort((a, b) => (a.date < b.date ? -1 : 1));

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_380px] gap-6 items-start">
      <Panel className="overflow-hidden">
        <PanelHeader title="Member events" />
        <ul className="p-4 space-y-3">
          {events.length === 0 && (
            <li className="flex flex-col items-center text-center gap-2 py-10">
              <PiCalendarStar className="text-4xl text-adm-accent" aria-hidden="true" />
              <span className="font-serif text-sm text-adm-muted">No events yet. Add your first one on the right.</span>
            </li>
          )}
          {sorted.map((ev) => {
            const d = ev.date ? new Date(`${ev.date}T12:00:00`) : null;
            return (
              <li
                key={ev.id}
                className={`group flex gap-4 rounded-xl border border-adm-line p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-cookie/50 hover:shadow-[0_12px_30px_-18px_rgba(201,142,85,0.6)] ${ev.status === "Ended" ? "opacity-60" : ""}`}
              >
                <div className="w-14 shrink-0 overflow-hidden rounded-xl border border-cookie/40 text-center transition-transform duration-300 group-hover:-rotate-3">
                  <p className="bg-cookie text-black font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] py-0.5">{d ? d.toLocaleDateString("en-CA", { month: "short" }) : "—"}</p>
                  <p className="font-sans font-semibold text-xl py-1.5 tabular-nums">{d ? d.getDate() : "?"}</p>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-sans font-semibold tracking-wide text-adm-title">{ev.name}</p>
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-montserrat text-[11px] font-medium ${statusStyle[ev.status]}`}>
                      {ev.status === "Live" && <span className="size-1.5 rounded-full bg-green-500 animate-pulse" aria-hidden="true" />}
                      {ev.status}
                    </span>
                  </div>
                  <p className="font-serif text-sm text-adm-muted mt-1">{ev.description}</p>
                  <div className="flex flex-wrap items-center gap-3 mt-3">
                    <div className="w-72">
                      <Segmented label={`Status for ${ev.name}`} options={["Upcoming", "Live", "Ended"] as const} value={ev.status} onChange={(status) => saveEvent({ ...ev, status })} />
                    </div>
                    <button
                      type="button"
                      onClick={() => confirm(`Delete "${ev.name}"?`) && deleteEvent(ev.id)}
                      aria-label={`Delete ${ev.name}`}
                      className="size-8 rounded-lg flex items-center justify-center text-lg text-adm-muted hover:bg-red-500/15 hover:text-red-500 transition-colors"
                    >
                      <PiTrash />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </Panel>
      <Panel className="p-5 xl:sticky xl:top-24">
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
          <h2 className="font-sans font-semibold text-sm tracking-[0.15em] uppercase text-adm-title flex items-center gap-2">
            <PiPlus aria-hidden="true" /> New event
          </h2>
          <label className={labelCls}>
            Name
            <DarkInput value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Members’ tasting night" className="mt-1.5" />
          </label>
          <label className={labelCls}>
            Date
            <DarkInput type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="mt-1.5" />
          </label>
          <label className={labelCls}>
            Description
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="mt-1.5 w-full bg-adm-bg border border-adm-line-strong rounded-md outline-none focus:border-cookie focus:ring-2 focus:ring-cookie/25 px-3 py-2 font-serif text-sm normal-case tracking-normal text-adm-fg transition-colors"
            />
          </label>
          {msg && <p className={`rounded-lg px-3 py-2 text-sm font-serif ${msg.endsWith("✓") ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"}`}>{msg}</p>}
          <ButtonGold type="submit" className="w-full">
            Add event
          </ButtonGold>
        </form>
      </Panel>
    </div>
  );
}
