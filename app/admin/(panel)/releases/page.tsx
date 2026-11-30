"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { PiCaretLeft, PiCaretRight, PiCheckSquare, PiSquare, PiPencilSimple, PiTrash, PiUploadSimple, PiX } from "react-icons/pi";
import { useAdmin } from "@/context/AdminContext";
import { supabase } from "@/lib/supabase";
import { friendlyError } from "@/lib/mappers";
import { DISTRIBUTION, MARKETING, Release, formatRelease, useReleases } from "@/lib/useReleases";
import { ButtonGold, DarkInput, Panel } from "../ui";

const DAY = 86_400_000;

function badge(iso: string) {
  const days = Math.ceil((new Date(iso).getTime() - Date.now()) / DAY);
  if (days <= 0) return { text: "RELEASED", cls: "bg-cream text-black italic underline" };
  return { text: `${days} DAY${days === 1 ? "" : "S"} TO GO`, cls: "bg-choco text-white" };
}

function Checks({ title, options, values, onToggle }: { title: string; options: string[]; values: string[]; onToggle: (v: string) => void }) {
  return (
    <div>
      <p className="font-sans text-lg tracking-[0.15em] uppercase">{title}</p>
      {options.map((o) => {
        const on = values.includes(o);
        return (
          <button key={o} type="button" onClick={() => onToggle(o)} className={`flex items-center gap-2 font-serif text-sm ${on ? "text-cookie" : "text-white/70"} ${title === "Marketing" ? "uppercase" : ""}`}>
            {on ? <PiCheckSquare aria-hidden="true" /> : <PiSquare aria-hidden="true" />}
            {o}
          </button>
        );
      })}
    </div>
  );
}

function MonthCalendar({ month, marked }: { month: Date; marked: Set<string> }) {
  const y = month.getFullYear();
  const m = month.getMonth();
  const first = new Date(y, m, 1).getDay();
  const days = new Date(y, m + 1, 0).getDate();
  const today = new Date();
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  return (
    <div className="grid grid-cols-7 gap-y-2 text-center font-sans text-xs mt-4">
      {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map((d) => (
        <span key={d} className="text-[9px] text-white/50">
          {d}
        </span>
      ))}
      {cells.map((d, i) => {
        if (!d) return <span key={i} />;
        const key = `${y}-${m}-${d}`;
        const isToday = today.getFullYear() === y && today.getMonth() === m && today.getDate() === d;
        return (
          <span
            key={i}
            className={`mx-auto size-7 flex items-center justify-center rounded-sm ${
              marked.has(key) ? "border border-cookie text-cookie bg-cookie/10" : "text-white/70"
            } ${isToday ? "font-bold underline text-white" : ""}`}
          >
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
  const fileRef = useRef<HTMLInputElement>(null);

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

  const marked = useMemo(
    () =>
      new Set(
        releases.map((r) => {
          const d = new Date(r.release_at);
          return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
        })
      ),
    [releases]
  );
  const base = new Date();
  const months = [0, 1].map((i) => new Date(base.getFullYear(), base.getMonth() + offset + i, 1));

  const toggle = (r: Release, field: "distribution" | "marketing", v: string) =>
    save({ ...r, [field]: r[field].includes(v) ? r[field].filter((x) => x !== v) : [...r[field], v] });

  const images = Array.from(new Set(products.map((p) => p.imageUrl)));

  return (
    <>
      <p className="font-serif italic text-cookie">
        <Link href="/admin/products" className="hover:underline">
          Products
        </Link>{" "}
        &gt; Upcoming Releases
      </p>
      <div className="flex flex-wrap justify-between items-center gap-4 mt-2 mb-8">
        <h1 className="font-sans font-semibold text-2xl md:text-[28px] tracking-[0.2em] uppercase text-cream">Upcoming Releases</h1>
        <ButtonGold onClick={() => setForm(blank())}>+ NEW DROP</ButtonGold>
      </div>
      {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

      <div className="grid grid-cols-[minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_280px] gap-6 items-start">
        <div className="space-y-5">
          {loading && <p className="font-serif text-white/70">Loading…</p>}
          {!loading && releases.length === 0 && <p className="font-serif text-white/70">No drops scheduled yet. Click “+ New drop”.</p>}
          {releases.map((r) => {
            const b = badge(r.release_at);
            const released = b.text === "RELEASED";
            return (
              <Panel key={r.id} className="grid sm:grid-cols-[160px_1fr] overflow-hidden">
                <div className="relative min-h-[160px] bg-black/40">
                  {r.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element -- local or uploaded image
                    <img src={r.image_url} alt={r.name} className="absolute inset-0 size-full object-cover" />
                  )}
                  <span className={`absolute top-2 left-2 text-[9px] font-bold tracking-wider px-2 py-1 rounded-sm ${b.cls}`}>{b.text}</span>
                </div>
                <div className="p-5">
                  <div className="flex justify-between gap-3">
                    <h2 className="font-sans font-semibold text-xl md:text-2xl tracking-[0.2em] uppercase">{r.name}</h2>
                    <div className="flex gap-3 text-lg shrink-0">
                      <button onClick={() => setForm({ ...r, release_at: toLocalInput(r.release_at) })} aria-label={`Edit ${r.name}`}>
                        <PiPencilSimple />
                      </button>
                      <button onClick={() => confirm(`Delete "${r.name}"?`) && remove(r.id)} aria-label={`Delete ${r.name}`}>
                        <PiTrash />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap justify-between gap-4 mt-3 border-b border-white/20 pb-3">
                    <p className="font-serif text-sm whitespace-pre-line max-w-[260px]">{r.details.split(" · ").join("\n")}</p>
                    <p className="font-serif italic text-lg text-white/70 text-right max-w-[220px]">{formatRelease(r.release_at)}</p>
                  </div>
                  {!released && (
                    <div className="flex flex-wrap justify-between gap-6 mt-3">
                      <Checks title="Distribution" options={DISTRIBUTION} values={r.distribution} onToggle={(v) => toggle(r, "distribution", v)} />
                      <Checks title="Marketing" options={MARKETING} values={r.marketing} onToggle={(v) => toggle(r, "marketing", v)} />
                    </div>
                  )}
                </div>
              </Panel>
            );
          })}
        </div>

        <div className="space-y-5">
          {months.map((m, i) => (
            <Panel key={m.toISOString()} className="p-5 bg-black/40">
              <div className="flex justify-between items-center">
                <p className="font-serif tracking-[0.15em]">{m.toLocaleString("en-CA", { month: "long", year: "numeric" })}</p>
                {i === 0 && (
                  <div className="flex gap-2">
                    <button onClick={() => setOffset(offset - 1)} aria-label="Previous month" className="size-6 border border-white/30 flex items-center justify-center">
                      <PiCaretLeft />
                    </button>
                    <button onClick={() => setOffset(offset + 1)} aria-label="Next month" className="size-6 border border-white/30 flex items-center justify-center">
                      <PiCaretRight />
                    </button>
                  </div>
                )}
              </div>
              <MonthCalendar month={m} marked={marked} />
            </Panel>
          ))}
        </div>
      </div>

      {form && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Release">
          <Panel className="w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto bg-[#2f2f2f]">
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
                <h2 className="font-sans font-semibold text-xl tracking-[0.15em]">{form.id ? "EDIT DROP" : "NEW DROP"}</h2>
                <button type="button" onClick={() => setForm(null)} aria-label="Close" className="text-xl">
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
                    className="flex-1 min-w-0 h-10 bg-[#2a2a2a] border border-cookie rounded-sm px-3 font-serif text-sm"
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
                    className="h-10 px-4 border border-cookie rounded-sm flex items-center gap-2 disabled:opacity-50"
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
                  <img src={form.image_url} alt="Release preview" className="mt-2 h-28 w-full object-cover rounded-sm" />
                )}
                <p className="mt-1 text-xs opacity-60">JPG, PNG or WebP, up to 5 MB.</p>
              </div>
              <div className="flex flex-wrap gap-10">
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
