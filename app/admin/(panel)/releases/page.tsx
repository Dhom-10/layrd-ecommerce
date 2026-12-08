"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { PiCaretLeft, PiCaretRight, PiCheck, PiPencilSimple, PiTrash, PiUploadSimple, PiX, PiPlus, PiClock, PiRocketLaunch } from "react-icons/pi";
import { useAdmin } from "@/context/AdminContext";
import { supabase } from "@/lib/supabase";
import { friendlyError } from "@/lib/mappers";
import { DISTRIBUTION, MARKETING, Release, useReleases } from "@/lib/useReleases";
import { ButtonGold, DarkInput, Panel } from "../ui";

const DAY = 86_400_000;
const TZ = "America/Edmonton";

/** "3 days to go", "5 hours to go"… or released */
function countdown(iso: string, now: number) {
  const ms = new Date(iso).getTime() - now;
  if (ms <= 0) return { text: "Released", released: true, soon: false };
  const days = Math.floor(ms / DAY);
  const hours = Math.floor((ms % DAY) / 3_600_000);
  const text = days >= 1 ? `${days}d ${hours}h to go` : hours >= 1 ? `${hours}h to go` : `${Math.max(1, Math.floor(ms / 60_000))} min to go`;
  return { text, released: false, soon: ms < 2 * DAY };
}

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

/** Big date tile: month on top, day number, then weekday + time. */
function DateTile({ iso, released }: { iso: string; released: boolean }) {
  const d = new Date(iso);
  const part = (o: Intl.DateTimeFormatOptions) => d.toLocaleString("en-CA", { ...o, timeZone: TZ });
  return (
    <div className="flex items-center gap-3 shrink-0">
      <div
        className={`w-16 overflow-hidden rounded-xl border text-center transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105 ${
          released ? "border-adm-line opacity-60" : "border-cookie/40"
        }`}
      >
        <p className={`font-montserrat text-[10px] font-semibold uppercase tracking-[0.2em] py-1 ${released ? "bg-adm-raised text-adm-muted" : "bg-cookie text-black"}`}>
          {part({ month: "short" })}
        </p>
        <p className="font-sans font-semibold text-2xl leading-none py-2 bg-adm-surface tabular-nums">{part({ day: "2-digit" })}</p>
      </div>
      <div className="leading-tight">
        <p className={`font-serif italic text-base ${released ? "text-adm-muted" : "text-adm-accent"}`}>{part({ weekday: "long" })}</p>
        <p className="font-montserrat text-xs text-adm-muted mt-1 flex items-center gap-1">
          <PiClock aria-hidden="true" />
          {part({ hour: "numeric", minute: "2-digit" })} · {part({ year: "numeric" })}
        </p>
      </div>
    </div>
  );
}

/** Channel toggles shown as chips (cards) or check rows (form). */
function Checks({ title, options, values, onToggle }: { title: string; options: string[]; values: string[]; onToggle: (v: string) => void }) {
  return (
    <div>
      <p className="font-montserrat text-[11px] font-medium uppercase tracking-[0.18em] text-adm-muted mb-2">
        {title} <span className="text-adm-accent">{values.filter((v) => options.includes(v)).length}/{options.length}</span>
      </p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = values.includes(o);
          return (
            <button
              key={o}
              type="button"
              onClick={() => onToggle(o)}
              aria-pressed={on}
              className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-full border font-montserrat text-xs transition-all duration-200 active:scale-95 ${
                on ? "bg-cookie/15 border-cookie/50 text-adm-accent" : "border-adm-line-strong text-adm-muted hover:border-cookie/50 hover:text-adm-fg"
              }`}
            >
              <span
                className={`size-4 rounded-full flex items-center justify-center text-[10px] transition-colors ${on ? "bg-cookie text-black" : "border border-adm-line-strong"}`}
                aria-hidden="true"
              >
                {on && <PiCheck />}
              </span>
              {o}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function MonthCalendar({
  month,
  byDay,
  hoverKey,
  onHoverKey,
  onPick,
  now,
}: {
  now: number;
  month: Date;
  byDay: Map<string, Release[]>;
  hoverKey: string | null;
  onHoverKey: (k: string | null) => void;
  onPick: (r: Release) => void;
}) {
  const y = month.getFullYear();
  const m = month.getMonth();
  const first = new Date(y, m, 1).getDay();
  const days = new Date(y, m + 1, 0).getDate();
  const todayKey = dayKey(new Date(now));
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  return (
    <div className="grid grid-cols-7 gap-y-1.5 text-center mt-4">
      {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
        <span key={i} className="font-montserrat text-[10px] font-medium text-adm-muted pb-1">
          {d}
        </span>
      ))}
      {cells.map((d, i) => {
        if (!d) return <span key={i} />;
        const key = `${y}-${m}-${d}`;
        const drops = byDay.get(key);
        const isToday = key === todayKey;
        const lit = hoverKey === key;
        const base = "relative mx-auto size-8 flex items-center justify-center rounded-lg font-montserrat text-xs transition-all duration-200";
        if (drops) {
          const past = new Date(drops[0].release_at).getTime() < now;
          return (
            <button
              key={i}
              type="button"
              title={drops.map((r) => r.name).join(", ")}
              aria-label={`${d} ${month.toLocaleString("en-CA", { month: "long" })}: ${drops.map((r) => r.name).join(", ")}`}
              onMouseEnter={() => onHoverKey(key)}
              onMouseLeave={() => onHoverKey(null)}
              onFocus={() => onHoverKey(key)}
              onBlur={() => onHoverKey(null)}
              onClick={() => onPick(drops[0])}
              className={`${base} font-semibold cursor-pointer ${past ? "bg-adm-raised text-adm-muted" : "bg-cookie text-black"} ${
                lit ? "scale-125 shadow-[0_6px_16px_-4px_rgba(201,142,85,0.7)] ring-2 ring-cookie/40" : "hover:scale-110"
              }`}
            >
              {d}
              {drops.length > 1 && <span className="absolute -top-1 -right-1 size-3.5 rounded-full bg-adm-title text-adm-surface text-[8px] flex items-center justify-center">{drops.length}</span>}
            </button>
          );
        }
        return (
          <span key={i} className={`${base} ${isToday ? "ring-1 ring-cookie text-adm-accent font-semibold" : "text-adm-fg/80"}`}>
            {d}
          </span>
        );
      })}
    </div>
  );
}

const blank = (): Omit<Release, "id"> & { id?: number } => ({
  name: "",
  image_url: "",
  release_at: "",
  details: "",
  distribution: ["Online Store"],
  marketing: [],
});

export default function ReleasesPage() {
  const { releases, loading, error, save, remove } = useReleases();
  const { products } = useAdmin();
  const [offset, setOffset] = useState(0);
  const [form, setForm] = useState<ReturnType<typeof blank> | null>(null);
  const [formError, setFormError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [hoverKey, setHoverKey] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const fileRef = useRef<HTMLInputElement>(null);

  // Keep the countdowns fresh
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);

  // Upload a photo from the admin's computer to Storage and use its public URL.
  async function uploadImage(file: File) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return setFormError("Use a JPG, PNG or WebP image.");
    if (file.size > 5 * 1024 * 1024) return setFormError("Image must be under 5 MB.");
    setUploading(true);
    setFormError("");
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
    const path = `releases/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("product-images").upload(path, file, { contentType: file.type });
    setUploading(false);
    if (error) return setFormError(friendlyError(error.message));
    const url = supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
    setForm((f) => (f ? { ...f, image_url: url } : f));
  }

  // Releases grouped by calendar day, so the calendar can show names and link to cards
  const byDay = useMemo(() => {
    const map = new Map<string, Release[]>();
    for (const r of releases) {
      const k = dayKey(new Date(r.release_at));
      map.set(k, [...(map.get(k) ?? []), r]);
    }
    return map;
  }, [releases]);
  const base = new Date();
  const months = [0, 1].map((i) => new Date(base.getFullYear(), base.getMonth() + offset + i, 1));

  const toggle = (r: Release, field: "distribution" | "marketing", v: string) =>
    save({ ...r, [field]: r[field].includes(v) ? r[field].filter((x) => x !== v) : [...r[field], v] });

  // Clicking a day in the calendar scrolls to that drop and flashes it
  const pick = (r: Release) => {
    const el = document.getElementById(`drop-${r.id}`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    setHoverKey(dayKey(new Date(r.release_at)));
    setTimeout(() => setHoverKey(null), 1600);
  };

  const images = Array.from(new Set(products.map((p) => p.imageUrl)));
  const upcomingCount = releases.filter((r) => new Date(r.release_at).getTime() > now).length;

  return (
    <>
      <p className="font-serif italic text-adm-accent text-sm">
        <Link href="/admin/products" className="hover:underline underline-offset-4">
          Products
        </Link>{" "}
        <span className="text-adm-muted">/</span> Upcoming releases
      </p>
      <div className="flex flex-wrap justify-between items-end gap-4 mt-2 mb-8">
        <div>
          <h1 className="font-sans font-semibold text-2xl md:text-[26px] tracking-[0.18em] uppercase text-adm-title">Upcoming releases</h1>
          <p className="font-serif italic text-base md:text-lg text-adm-muted mt-1">
            {upcomingCount ? `${upcomingCount} drop${upcomingCount === 1 ? "" : "s"} on the way` : "Plan your next drop"}
          </p>
        </div>
        <ButtonGold onClick={() => setForm(blank())} className="inline-flex items-center gap-2">
          <PiPlus aria-hidden="true" /> New drop
        </ButtonGold>
      </div>
      {error && <p className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-500 font-serif text-sm">{error}</p>}

      <div className="grid grid-cols-[minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_300px] gap-6 items-start">
        <div className="space-y-5">
          {loading &&
            [0, 1].map((i) => <div key={i} className="h-56 rounded-xl bg-adm-surface border border-adm-line animate-pulse" />)}
          {!loading && releases.length === 0 && (
            <Panel className="flex flex-col items-center text-center gap-3 py-14 px-6">
              <span className="size-14 rounded-2xl bg-cookie/15 text-adm-accent text-3xl flex items-center justify-center" aria-hidden="true">
                <PiRocketLaunch />
              </span>
              <p className="font-sans font-semibold tracking-[0.15em] uppercase text-adm-title">Schedule your first drop</p>
              <p className="font-serif text-sm text-adm-muted max-w-sm">Pick a date, choose where it goes out, and plan the marketing in one place.</p>
              <ButtonGold onClick={() => setForm(blank())} className="mt-2 inline-flex items-center gap-2">
                <PiPlus aria-hidden="true" /> New drop
              </ButtonGold>
            </Panel>
          )}
          {releases.map((r) => {
            const c = countdown(r.release_at, now);
            const key = dayKey(new Date(r.release_at));
            const lit = hoverKey === key;
            const ready = r.distribution.length + r.marketing.length;
            const total = DISTRIBUTION.length + MARKETING.length;
            return (
              <article
                key={r.id}
                id={`drop-${r.id}`}
                onMouseEnter={() => setHoverKey(key)}
                onMouseLeave={() => setHoverKey(null)}
                className={`group grid sm:grid-cols-[200px_minmax(0,1fr)] overflow-hidden rounded-xl border bg-adm-surface scroll-mt-28 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgba(201,142,85,0.5)] ${
                  lit ? "border-cookie/70" : "border-adm-line"
                } ${c.released ? "opacity-75" : ""}`}
              >
                <div className="relative min-h-[180px] bg-adm-raised overflow-hidden">
                  {r.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element -- local or uploaded image
                    <img src={r.image_url} alt={r.name} className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-out group-hover:scale-110" />
                  ) : (
                    <PiRocketLaunch className="absolute inset-0 m-auto text-5xl text-adm-muted" aria-hidden="true" />
                  )}
                  <span className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" aria-hidden="true" />
                  <span
                    className={`absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-montserrat text-[11px] font-semibold backdrop-blur ${
                      c.released ? "bg-[#f7e5ce]/90 text-[#3b1e0c]" : c.soon ? "bg-[#c98e55] text-[#1c1c1c]" : "bg-[#1c1c1c]/75 text-[#f7e5ce]"
                    }`}
                  >
                    {!c.released && <span className={`size-1.5 rounded-full ${c.soon ? "bg-[#1c1c1c] animate-pulse" : "bg-[#c98e55]"}`} aria-hidden="true" />}
                    {c.text}
                  </span>
                </div>

                <div className="p-5 md:p-6 flex flex-col gap-4 min-w-0">
                  <div className="flex justify-between items-start gap-3">
                    <h2 className="font-sans font-semibold text-xl md:text-2xl tracking-[0.18em] uppercase text-adm-title">{r.name}</h2>
                    <div className="flex gap-1 shrink-0">
                      <button
                        onClick={() => setForm({ ...r, release_at: toLocalInput(r.release_at) })}
                        aria-label={`Edit ${r.name}`}
                        className="size-9 rounded-lg flex items-center justify-center text-lg text-adm-muted hover:bg-cookie/15 hover:text-adm-accent transition-colors"
                      >
                        <PiPencilSimple />
                      </button>
                      <button
                        onClick={() => confirm(`Delete "${r.name}"?`) && remove(r.id)}
                        aria-label={`Delete ${r.name}`}
                        className="size-9 rounded-lg flex items-center justify-center text-lg text-adm-muted hover:bg-red-500/15 hover:text-red-500 transition-colors"
                      >
                        <PiTrash />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap justify-between items-center gap-4 pb-4 border-b border-adm-line">
                    {r.details ? (
                      <ul className="font-serif text-sm text-adm-fg/90 space-y-0.5">
                        {r.details.split(" · ").map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    ) : (
                      <span />
                    )}
                    <DateTile iso={r.release_at} released={c.released} />
                  </div>

                  {!c.released && (
                    <>
                      <div className="grid sm:grid-cols-2 gap-5">
                        <Checks title="Distribution" options={DISTRIBUTION} values={r.distribution} onToggle={(v) => toggle(r, "distribution", v)} />
                        <Checks title="Marketing" options={MARKETING} values={r.marketing} onToggle={(v) => toggle(r, "marketing", v)} />
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-1.5 rounded-full bg-adm-raised overflow-hidden">
                          <div className="h-full rounded-full bg-cookie transition-all duration-500 ease-out" style={{ width: `${(ready / total) * 100}%` }} />
                        </div>
                        <span className="font-montserrat text-[11px] text-adm-muted tabular-nums">
                          {ready === total ? "Launch ready" : `${ready}/${total} channels set`}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        <Panel className="p-5 xl:sticky xl:top-24">
          <div className="flex justify-between items-center">
            <p className="font-sans font-semibold text-sm tracking-[0.15em] uppercase text-adm-title">Drop calendar</p>
            <div className="flex gap-1">
              <button
                onClick={() => setOffset(offset - 1)}
                aria-label="Previous month"
                className="size-8 rounded-lg border border-adm-line-strong flex items-center justify-center text-adm-muted hover:border-cookie hover:text-adm-accent transition-colors"
              >
                <PiCaretLeft />
              </button>
              {offset !== 0 && (
                <button
                  onClick={() => setOffset(0)}
                  className="h-8 px-2 rounded-lg border border-adm-line-strong font-montserrat text-[11px] text-adm-muted hover:border-cookie hover:text-adm-accent transition-colors"
                >
                  Today
                </button>
              )}
              <button
                onClick={() => setOffset(offset + 1)}
                aria-label="Next month"
                className="size-8 rounded-lg border border-adm-line-strong flex items-center justify-center text-adm-muted hover:border-cookie hover:text-adm-accent transition-colors"
              >
                <PiCaretRight />
              </button>
            </div>
          </div>
          {months.map((m, i) => (
            <div key={m.toISOString()} className={i ? "mt-6 pt-5 border-t border-adm-line" : "mt-4"}>
              <p className="font-serif italic text-lg text-adm-accent">{m.toLocaleString("en-CA", { month: "long", year: "numeric" })}</p>
              <MonthCalendar month={m} byDay={byDay} hoverKey={hoverKey} onHoverKey={setHoverKey} onPick={pick} now={now} />
            </div>
          ))}
          <div className="flex flex-wrap gap-4 mt-5 pt-4 border-t border-adm-line font-montserrat text-[11px] text-adm-muted">
            <span className="flex items-center gap-1.5">
              <span className="size-3 rounded bg-cookie" aria-hidden="true" /> Drop
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-3 rounded ring-1 ring-cookie" aria-hidden="true" /> Today
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-3 rounded bg-adm-raised" aria-hidden="true" /> Released
            </span>
          </div>
        </Panel>
      </div>

      {form && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Release">
          <Panel className="w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto shadow-2xl">
            <form
              className="space-y-4"
              onSubmit={async (e) => {
                e.preventDefault();
                if (!form.name.trim() || !form.release_at) return setFormError("Name and release date are required.");
                const err = await save({ ...form, name: form.name.trim(), release_at: new Date(form.release_at).toISOString(), image_url: form.image_url || null });
                if (err) return setFormError(err);
                setForm(null);
                setFormError("");
              }}
            >
              <div className="flex justify-between items-center">
                <h2 className="font-sans font-semibold text-xl tracking-[0.15em] text-adm-title">{form.id ? "EDIT DROP" : "NEW DROP"}</h2>
                <button type="button" onClick={() => setForm(null)} aria-label="Close" className="size-9 rounded-lg flex items-center justify-center text-xl hover:bg-adm-raised transition-colors">
                  <PiX />
                </button>
              </div>
              <label className="block text-sm">
                Name
                <DarkInput value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </label>
              <label className="block text-sm">
                Release date &amp; time
                <DarkInput type="datetime-local" value={form.release_at} onChange={(e) => setForm({ ...form, release_at: e.target.value })} />
              </label>
              <label className="block text-sm">
                Quantities / details (separate lines with “ · ”)
                <DarkInput value={form.details} onChange={(e) => setForm({ ...form, details: e.target.value })} placeholder="50ml - 500 units · 100ml - 500 units" />
              </label>
              <div className="text-sm">
                <label htmlFor="release-image">Image</label>
                <div className="flex gap-2">
                  <select
                    id="release-image"
                    value={form.image_url ?? ""}
                    onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                    className="flex-1 min-w-0 h-10 bg-adm-bg border border-adm-line-strong rounded-md outline-none focus:border-cookie focus:ring-2 focus:ring-cookie/25 px-3 font-serif text-sm"
                  >
                    <option value="">No image</option>
                    {Array.from(new Set([...(form.image_url ? [form.image_url] : []), "/images/pistachio-tiramisu.jpg", "/images/espresso-pouches.jpg", ...images])).map((src) => (
                      <option key={src} value={src}>
                        {src.split("/").pop()}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className="h-10 px-4 border border-adm-line-strong rounded-md flex items-center gap-2 hover:border-cookie hover:text-adm-accent transition-colors disabled:opacity-50"
                  >
                    <PiUploadSimple />
                    {uploading ? "Uploading…" : "Upload"}
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadImage(f);
                      e.target.value = "";
                    }}
                  />
                </div>
                {form.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element -- admin preview of local or uploaded image
                  <img src={form.image_url} alt="Release preview" className="mt-2 h-28 w-full object-cover rounded-md" />
                )}
                <p className="mt-1 text-xs opacity-60">JPG, PNG or WebP, up to 5 MB.</p>
              </div>
              <div className="grid gap-5">
                <Checks
                  title="Distribution"
                  options={DISTRIBUTION}
                  values={form.distribution}
                  onToggle={(v) => setForm({ ...form, distribution: form.distribution.includes(v) ? form.distribution.filter((x) => x !== v) : [...form.distribution, v] })}
                />
                <Checks
                  title="Marketing"
                  options={MARKETING}
                  values={form.marketing}
                  onToggle={(v) => setForm({ ...form, marketing: form.marketing.includes(v) ? form.marketing.filter((x) => x !== v) : [...form.marketing, v] })}
                />
              </div>
              {formError && <p className="text-red-400 text-sm">{formError}</p>}
              <ButtonGold type="submit" className="w-full" disabled={uploading}>
                Save drop
              </ButtonGold>
            </form>
          </Panel>
        </div>
      )}
    </>
  );
}

function toLocalInput(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
