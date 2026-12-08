"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PiTrash, PiUploadSimple, PiX, PiClipboardText } from "react-icons/pi";
import { useAdmin, AdminProduct } from "@/context/AdminContext";
import { supabase } from "@/lib/supabase";
import { friendlyError } from "@/lib/mappers";
import { ButtonGold, Panel } from "./ui";

/** Full-page "Edit Product" / "Edit Bundle" screen (Figma: Products > Edit Product). */

type SizeRow = { size: string; price: string };
const SHELF_OPTIONS = ["Refrigeration required", "Shelf-stable for 6 months", "Best within 3 days"];
const DB_CATEGORY: Record<string, string> = { CA: "cakes", CO: "coffee", BD: "bundles" };

const input =
  "w-full h-10 bg-adm-bg border border-adm-line-strong rounded-md outline-none focus:border-cookie focus:ring-2 focus:ring-cookie/25 px-3 font-serif text-sm text-white outline-none focus:border-cookie focus:ring-2 focus:ring-cookie/25";
const label = "block font-sans font-semibold text-sm tracking-[0.12em] uppercase mb-2";
const sectionTitle = "font-sans font-semibold text-lg tracking-[0.12em] border-b border-white/20 pb-2 mb-5";

function Toggle({ on, onChange, label: text }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={text}
      onClick={() => onChange(!on)}
      className={`shrink-0 w-9 h-5 rounded-full relative transition-colors ${on ? "bg-cookie" : "bg-white/30"}`}
    >
      <span className={`absolute top-0.5 size-4 rounded-full bg-[#fff] transition-all ${on ? "left-[18px]" : "left-0.5"}`} />
    </button>
  );
}

function Chips({ values, onRemove }: { values: string[]; onRemove: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {values.map((v) => (
        <span key={v} className="inline-flex items-center gap-2 bg-black/60 border border-white/20 rounded-md px-3 h-8 font-serif text-sm">
          {v}
          <button type="button" onClick={() => onRemove(v)} aria-label={`Remove ${v}`}>
            <PiX />
          </button>
        </span>
      ))}
    </div>
  );
}

function AddChip({ onAdd, placeholder }: { onAdd: (v: string) => void; placeholder: string }) {
  const [value, setValue] = useState("");
  const add = () => {
    const v = value.trim();
    if (v) onAdd(v);
    setValue("");
  };
  return (
    <div className="flex gap-2">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            add();
          }
        }}
        placeholder={placeholder}
        aria-label={placeholder}
        className={`${input} max-w-[180px]`}
      />
      <ButtonGold type="button" onClick={add} className="h-10 px-4">
        ADD
      </ButtonGold>
    </div>
  );
}

export default function ProductEditor({ id, kind }: { id: number; kind: "products" | "bundles" }) {
  const { products, loading, saveProductDetails } = useAdmin();
  const product = products.find((p) => p.productID === id);

  if (loading) return <p className="font-serif text-white/70">Loading…</p>;
  if (!product)
    return (
      <p className="font-serif text-white/70">
        Product not found.{" "}
        <Link href={`/admin/${kind}`} className="text-cookie underline">
          Back to {kind}
        </Link>
      </p>
    );
  return <EditorForm key={product.productID} product={product} kind={kind} save={saveProductDetails} />;
}

function EditorForm({
  product,
  kind,
  save,
}: {
  product: AdminProduct;
  kind: "products" | "bundles";
  save: (id: number, patch: Record<string, unknown>) => Promise<string | null>;
}) {
  const router = useRouter();
  const p = product as AdminProduct & { wholesalePrice: number; wholesaleMinQty: number };
  const prefix = p.sku.slice(1, 3);

  const [name, setName] = useState(p.name);
  const [shortDesc, setShortDesc] = useState(p.description);
  const [longDesc, setLongDesc] = useState(p.longDescription ?? "");
  const [category, setCategory] = useState(DB_CATEGORY[prefix] ?? "cakes");
  const [sizes, setSizes] = useState<SizeRow[]>(
    p.options?.label === "Size"
      ? p.options.values.map((v) => ({ size: v, price: String(p.sizePrices?.[v.toUpperCase()] ?? p.price) }))
      : []
  );
  const [basePrice, setBasePrice] = useState(String(p.price));
  const [compareAt, setCompareAt] = useState(p.compareAtPrice != null ? String(p.compareAtPrice) : "");
  const [wholesalePrice, setWholesalePrice] = useState(String(p.wholesalePrice));
  const [wholesaleMin, setWholesaleMin] = useState(String(p.wholesaleMinQty));
  const [stock, setStock] = useState(String(p.stock));
  const [lowAlert, setLowAlert] = useState(String(p.lowStockAlert ?? 20));
  const [flavors, setFlavors] = useState(p.flavors.join(", "));
  const [sweetness, setSweetness] = useState(p.sweetness ?? 3);
  const [shelf, setShelf] = useState(p.shelfLife ?? SHELF_OPTIONS[0]);
  const [allergens, setAllergens] = useState<string[]>(p.allergens ?? []);
  const [image, setImage] = useState(p.imageUrl);
  const [gallery, setGallery] = useState<string[]>(Array.from(new Set([p.imageUrl, ...(p.gallery ?? [])])));
  const [visible, setVisible] = useState(p.visible);
  const [featured, setFeatured] = useState(p.featured ?? false);
  const [limited, setLimited] = useState(p.tag === "LIMITED");
  const [limitedUntil, setLimitedUntil] = useState(p.limitedUntil ?? "");
  const [tags, setTags] = useState<string[]>(p.tags ?? []);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!status?.ok) return;
    const t = setTimeout(() => setStatus(null), 2500);
    return () => clearTimeout(t);
  }, [status]);

  async function upload(file: File) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return setStatus({ ok: false, text: "Use a JPG, PNG or WebP image." });
    if (file.size > 5 * 1024 * 1024) return setStatus({ ok: false, text: "Image must be under 5 MB." });
    setUploading(true);
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
    const path = `product-${p.productID}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("product-images").upload(path, file, { contentType: file.type });
    setUploading(false);
    if (error) return setStatus({ ok: false, text: friendlyError(error.message) });
    const url = supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
    setGallery((g) => [...g, url]);
    setImage(url);
  }

  async function onSave() {
    const num = (v: string) => Number(v);
    if (!name.trim()) return setStatus({ ok: false, text: "Product name is required." });
    const sizeRows = sizes.filter((s) => s.size.trim());
    if (sizeRows.some((s) => !(num(s.price) > 0))) return setStatus({ ok: false, text: "Every size needs a price above $0." });
    const regular = sizeRows.find((s) => s.size.toLowerCase() === "regular") ?? sizeRows[0];
    const price = regular ? num(regular.price) : num(basePrice);
    if (!(price > 0)) return setStatus({ ok: false, text: "Price must be above $0." });
    if (compareAt && !(num(compareAt) > price)) return setStatus({ ok: false, text: "Compare-at price should be higher than the price." });
    if (!(num(wholesalePrice) > 0) || !(num(wholesaleMin) >= 1)) return setStatus({ ok: false, text: "Check the wholesale price and minimum." });
    if (!Number.isInteger(num(stock)) || num(stock) < 0) return setStatus({ ok: false, text: "Available quantity must be 0 or more." });
    if (limited && !limitedUntil) return setStatus({ ok: false, text: "Pick an end date for the limited edition." });

    setBusy(true);
    const err = await save(p.productID, {
      name: name.trim(),
      description: shortDesc.trim(),
      long_description: longDesc.trim() || null,
      category,
      price,
      compare_at_price: compareAt ? num(compareAt) : null,
      sizes: sizeRows.length ? sizeRows.map((s) => s.size.trim().toUpperCase()) : null,
      size_prices: sizeRows.length ? Object.fromEntries(sizeRows.map((s) => [s.size.trim().toUpperCase(), num(s.price)])) : null,
      wholesale_price: num(wholesalePrice),
      wholesale_min_qty: Math.round(num(wholesaleMin)),
      stock: num(stock),
      low_stock_alert: Math.max(0, Math.round(num(lowAlert) || 0)),
      flavors: flavors
        .split(",")
        .map((f) => f.trim().toLowerCase())
        .filter(Boolean),
      sweetness,
      shelf_life: shelf,
      allergens,
      image_url: image,
      gallery: gallery.filter((g) => g !== image),
      active: visible,
      featured,
      tag: limited ? "LIMITED" : p.tag === "LIMITED" ? "" : p.tag,
      limited_until: limited ? limitedUntil : null,
      tags,
    });
    setBusy(false);
    setStatus(err ? { ok: false, text: err } : { ok: true, text: "Changes saved ✓" });
  }

  return (
    <>
      <p className="font-serif italic text-cookie">
        <Link href={`/admin/${kind}`} className="hover:underline">
          {kind === "bundles" ? "Bundles" : "Products"}
        </Link>{" "}
        &gt; Edit {kind === "bundles" ? "Bundle" : "Product"}
      </p>
      <div className="flex flex-wrap justify-between items-center gap-4 mt-2 mb-8">
        <h1 className="font-sans font-semibold text-2xl md:text-[28px] tracking-[0.2em] uppercase text-adm-title">{name || "Untitled"}</h1>
        <div className="flex items-center gap-4">
          {status && <p className={`text-sm ${status.ok ? "text-green-400" : "text-red-400"}`}>{status.text}</p>}
          <ButtonGold onClick={onSave} disabled={busy}>
            {busy ? "SAVING…" : "SAVE CHANGES"}
          </ButtonGold>
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_300px] gap-6 items-start">
        <div className="space-y-6 min-w-0">
          <Panel className="p-5 md:p-6">
            <h2 className={sectionTitle}>Basic Information</h2>
            <label className={label}>
              Product name
              <input value={name} onChange={(e) => setName(e.target.value)} className={`${input} mt-2 normal-case tracking-normal font-normal`} />
            </label>
            <label className={`${label} mt-5`}>
              Short description
              <input value={shortDesc} onChange={(e) => setShortDesc(e.target.value)} className={`${input} mt-2 normal-case tracking-normal font-normal`} />
            </label>
            <label className={`${label} mt-5`}>
              Description
              <textarea
                value={longDesc}
                onChange={(e) => setLongDesc(e.target.value)}
                rows={4}
                className={`${input} h-auto py-2 mt-2 normal-case tracking-normal font-normal`}
              />
            </label>
            <div className="grid sm:grid-cols-2 gap-5 mt-5">
              <label className={label}>
                Product ID
                <input value={p.sku} readOnly className={`${input} mt-2 opacity-70 normal-case tracking-normal font-normal max-w-[180px]`} />
              </label>
              <label className={label}>
                Category
                <select value={category} onChange={(e) => setCategory(e.target.value)} className={`${input} mt-2 normal-case tracking-normal font-normal max-w-[180px]`}>
                  <option value="cakes">Cake</option>
                  <option value="coffee">Coffee</option>
                  <option value="bundles">Bundle</option>
                </select>
              </label>
            </div>
          </Panel>

          <Panel className="p-5 md:p-6">
            <h2 className={sectionTitle}>Pricing &amp; Inventory</h2>
            <p className="font-sans font-semibold tracking-[0.1em] mb-3">Size &amp; Pricing</p>
            {sizes.length > 0 ? (
              <div className="overflow-x-auto relative">
                <table className="w-full min-w-[420px] text-sm">
                  <thead className="bg-black/30 text-white/70 text-xs tracking-[0.15em] uppercase">
                    <tr>
                      <th className="text-left px-4 py-2 font-normal">Size</th>
                      <th className="text-left px-4 py-2 font-normal">Price ($)</th>
                      <th className="px-4 py-2" />
                    </tr>
                  </thead>
                  <tbody>
                    {sizes.map((s, i) => (
                      <tr key={i} className="border-t border-white/10">
                        <td className="px-4 py-2">
                          <input
                            value={s.size}
                            aria-label="Size name"
                            onChange={(e) => setSizes(sizes.map((x, j) => (j === i ? { ...x, size: e.target.value } : x)))}
                            className={`${input} h-8 max-w-[140px]`}
                          />
                        </td>
                        <td className="px-4 py-2">
                          <input
                            type="number"
                            min={0}
                            step="0.01"
                            value={s.price}
                            aria-label={`Price for ${s.size}`}
                            onChange={(e) => setSizes(sizes.map((x, j) => (j === i ? { ...x, price: e.target.value } : x)))}
                            className={`${input} h-8 max-w-[110px]`}
                          />
                        </td>
                        <td className="px-4 py-2 text-right">
                          <button type="button" onClick={() => setSizes(sizes.filter((_, j) => j !== i))} aria-label={`Remove ${s.size}`} className="text-lg">
                            <PiTrash />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <label className="block text-xs tracking-wider max-w-[160px]">
                Price ($)
                <input type="number" min={0} step="0.01" value={basePrice} onChange={(e) => setBasePrice(e.target.value)} className={`${input} mt-1`} />
              </label>
            )}
            <button type="button" onClick={() => setSizes([...sizes, { size: "", price: basePrice }])} className="mt-3 text-sm text-cookie underline">
              + Add size
            </button>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 mt-6">
              <label className="block text-xs tracking-wider">
                Compare-at price ($)
                <input type="number" min={0} step="0.01" value={compareAt} placeholder="—" onChange={(e) => setCompareAt(e.target.value)} className={`${input} mt-1`} />
              </label>
              <label className="block text-xs tracking-wider">
                Wholesale price ($)
                <input type="number" min={0} step="0.01" value={wholesalePrice} onChange={(e) => setWholesalePrice(e.target.value)} className={`${input} mt-1`} />
              </label>
              <label className="block text-xs tracking-wider">
                Wholesale minimum
                <input type="number" min={1} value={wholesaleMin} onChange={(e) => setWholesaleMin(e.target.value)} className={`${input} mt-1`} />
              </label>
            </div>

            <p className="font-sans font-semibold tracking-[0.1em] mt-8 mb-3 flex items-center gap-2">
              <PiClipboardText aria-hidden="true" /> Stock Management
            </p>
            <div className="grid grid-cols-2 gap-5 max-w-md">
              <label className="block text-xs tracking-wider">
                Available quantity
                <input type="number" min={0} value={stock} onChange={(e) => setStock(e.target.value)} className={`${input} mt-1`} />
              </label>
              <label className="block text-xs tracking-wider">
                Low stock alert
                <input type="number" min={0} value={lowAlert} onChange={(e) => setLowAlert(e.target.value)} className={`${input} mt-1`} />
              </label>
            </div>
          </Panel>

          <Panel className="p-5 md:p-6">
            <h2 className={sectionTitle}>Culinary Attributes</h2>
            <label className="block font-sans font-semibold tracking-[0.1em]">
              Flavor Profile
              <input
                value={flavors}
                onChange={(e) => setFlavors(e.target.value)}
                placeholder="Fruity, Classic, Creamy"
                className={`${input} mt-2 font-normal tracking-normal`}
              />
            </label>
            <div className="grid sm:grid-cols-[1fr_220px] gap-6 mt-6">
              <div>
                <div className="flex justify-between font-sans font-semibold tracking-[0.1em]">
                  Sweetness Level <span className="text-cookie text-sm">{sweetness}/5</span>
                </div>
                <div className="flex gap-1.5 mt-3" role="radiogroup" aria-label="Sweetness level">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      role="radio"
                      aria-checked={sweetness === n}
                      aria-label={`${n} of 5`}
                      onClick={() => setSweetness(n)}
                      className={`h-2 flex-1 rounded-full ${n <= sweetness ? "bg-cookie" : "bg-white/40"}`}
                    />
                  ))}
                </div>
              </div>
              <label className="block font-sans font-semibold tracking-[0.1em]">
                Shelf Life
                <select value={shelf} onChange={(e) => setShelf(e.target.value)} className={`${input} mt-2 font-normal tracking-normal`}>
                  {Array.from(new Set([shelf, ...SHELF_OPTIONS])).map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </label>
            </div>
            <p className="font-sans font-semibold tracking-[0.1em] mt-6 mb-3">Allergens</p>
            <div className="flex flex-wrap justify-between gap-4">
              <Chips values={allergens} onRemove={(v) => setAllergens(allergens.filter((a) => a !== v))} />
              <AddChip placeholder="Add allergen" onAdd={(v) => !allergens.includes(v) && setAllergens([...allergens, v])} />
            </div>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel className="p-5">
            <h2 className={sectionTitle}>Media</h2>
            {/* eslint-disable-next-line @next/next/no-img-element -- admin preview of local or uploaded images */}
            <img src={image} alt={name} className="w-full aspect-[4/3] object-cover rounded-md" />
            <div className="flex flex-wrap gap-2 mt-3">
              {gallery.map((g) => (
                <div key={g} className="relative">
                  <button
                    type="button"
                    onClick={() => setImage(g)}
                    aria-label="Use as main image"
                    className={`size-14 rounded-md overflow-hidden border-2 ${g === image ? "border-cookie" : "border-transparent"}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- thumbnail */}
                    <img src={g} alt="" className="size-full object-cover" />
                  </button>
                  {g !== image && (
                    <button
                      type="button"
                      onClick={() => setGallery(gallery.filter((x) => x !== g))}
                      aria-label="Remove image"
                      className="absolute -top-1.5 -right-1.5 size-5 rounded-full bg-black text-[#fff] text-xs flex items-center justify-center"
                    >
                      <PiX />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="size-14 rounded-md border border-white/40 flex flex-col items-center justify-center text-[10px] gap-1"
              >
                <PiUploadSimple className="text-lg" />
                {uploading ? "…" : "Upload"}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) upload(f);
                  e.target.value = "";
                }}
              />
            </div>
          </Panel>

          <Panel className="p-5">
            <h2 className={sectionTitle}>Visibility</h2>
            {[
              { on: visible, set: setVisible, title: "Visible to Public", text: "Product is shown in the shop and the wholesale catalog." },
              { on: featured, set: setFeatured, title: "Highlight on Home Page", text: "Show it in “Our featured collection” on the home page." },
              { on: limited, set: setLimited, title: "Limited Edition", text: "Adds the “Limited” label and an end date for availability." },
            ].map((o) => (
              <div key={o.title} className="border border-white/20 rounded-md p-3 mb-3 flex gap-3">
                <Toggle on={o.on} onChange={o.set} label={o.title} />
                <div>
                  <p className={`font-sans font-semibold text-sm ${o.on && o.title.startsWith("Highlight") ? "text-cookie" : ""}`}>{o.title}</p>
                  <p className="font-serif text-xs text-white/70">{o.text}</p>
                  {o.title === "Limited Edition" && limited && (
                    <label className="block text-[11px] font-semibold mt-2">
                      Limited end date
                      <input type="date" value={limitedUntil} onChange={(e) => setLimitedUntil(e.target.value)} className={`${input} h-8 mt-1`} />
                    </label>
                  )}
                </div>
              </div>
            ))}
          </Panel>

          <Panel className="p-5">
            <h2 className={sectionTitle}>Product Tags</h2>
            <AddChip placeholder="Add tag" onAdd={(v) => !tags.includes(v) && setTags([...tags, v])} />
            <div className="mt-4">
              <Chips values={tags} onRemove={(v) => setTags(tags.filter((t) => t !== v))} />
            </div>
          </Panel>

          <button type="button" onClick={() => router.push(`/products/${p.productID}`)} className="text-sm text-cookie underline">
            View in shop →
          </button>
        </div>
      </div>
    </>
  );
}
