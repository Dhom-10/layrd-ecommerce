"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { PiMagnifyingGlass, PiCalendar, PiClock, PiCalendarCheck, PiFunnelSimple, PiPencilSimple, PiUploadSimple, PiX, PiPlus, PiMinus, PiArrowUpRight } from "react-icons/pi";
import { useAdmin } from "@/context/AdminContext";
import { supabase } from "@/lib/supabase";
import { friendlyError } from "@/lib/mappers";
import { LOW_STOCK, money } from "@/lib/adminData";
import { formatRelease, useReleases } from "@/lib/useReleases";
import { Category, Product } from "@/types/models";
import { ButtonGold, DarkInput, PageTitle, Panel, Pill, Switch, Td, Th } from "./ui";

type StockFilter = "All" | "In Stock" | "Low Stock" | "Out of Stock" | "Hidden";

const imageChoices = [
  "/images/fruit-salad.jpg",
  "/images/tiramisu.jpg",
  "/images/oreo-cheesecake.jpg",
  "/images/lotus-cheesecake.jpg",
  "/images/kinder-bueno.jpg",
  "/images/strawberry-matcha.jpg",
  "/images/single-espresso.jpg",
  "/images/double-espresso.jpg",
  "/images/classic-bundle.jpg",
  "/images/espresso-duo.jpg",
];

export default function ProductManager({ mode, startOpen = false }: { mode: "products" | "bundles"; startOpen?: boolean }) {
  const { products, updateProduct, createProduct, loading, error: loadError } = useAdmin();
  const updateInventory = updateProduct;
  const [query, setQuery] = useState("");
  const [stockFilter, setStockFilter] = useState<StockFilter>("All");
  const [category, setCategory] = useState<Category | "All">("All");
  const { upcoming } = useReleases();
  const next = upcoming[0];
  const [editing, setEditing] = useState<Product | null>(startOpen ? blankProduct(mode) : null);
  const [nowMs] = useState(() => Date.now());

  const all = useMemo(
    () =>
      products
        .filter((p) => (mode === "bundles" ? p.category === "Bundles" : p.category !== "Bundles"))
        .map((p) => ({ ...p, msrp: undefined as number | undefined })),
    [products, mode]
  );

  const counts = (visible: boolean, c: Category) => all.filter((p) => p.visible === visible && p.category === c).length;
  const categories: Category[] = mode === "bundles" ? ["Bundles"] : ["Cakes", "Coffee", "Limited"];

  const shown = all.filter((p) => {
    const q = query.trim().toLowerCase();
    if (q && !`${p.sku} ${p.name}`.toLowerCase().includes(q)) return false;
    if (category !== "All" && p.category !== category) return false;
    if (stockFilter === "In Stock") return p.visible && p.stock > (p.lowStockAlert ?? LOW_STOCK);
    if (stockFilter === "Low Stock") return p.visible && p.stock > 0 && p.stock <= (p.lowStockAlert ?? LOW_STOCK);
    if (stockFilter === "Out of Stock") return p.stock === 0;
    if (stockFilter === "Hidden") return !p.visible;
    return true;
  });

  const statusFilters: StockFilter[] = ["All", "In Stock", "Low Stock", "Out of Stock", "Hidden"];
  const filterCount = (f: StockFilter) =>
    f === "All"
      ? all.length
      : f === "In Stock"
        ? all.filter((p) => p.visible && p.stock > (p.lowStockAlert ?? LOW_STOCK)).length
        : f === "Low Stock"
          ? all.filter((p) => p.visible && p.stock > 0 && p.stock <= (p.lowStockAlert ?? LOW_STOCK)).length
          : f === "Out of Stock"
            ? all.filter((p) => p.stock === 0).length
            : all.filter((p) => !p.visible).length;
  const daysToNext = next ? Math.max(0, Math.ceil((new Date(next.release_at).getTime() - nowMs) / 86_400_000)) : null;

  return (
    <>
      <PageTitle
        title={mode === "bundles" ? "Bundles" : "Product catalog"}
        subtitle={
          mode === "bundles"
            ? "Create and manage product collections and pricing tiers"
            : "Manage inventory, monitor stock levels, and coordinate upcoming releases."
        }
        actions={
          <ButtonGold onClick={() => setEditing(blankProduct(mode))} className="inline-flex items-center gap-2">
            <PiPlus aria-hidden="true" /> Add {mode === "bundles" ? "bundle" : "product"}
          </ButtonGold>
        }
      />

      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[230px_minmax(0,1fr)] gap-6">
        {/* Categories sidebar */}
        <Panel className="p-4 h-fit lg:sticky lg:top-24">
          <p className="flex items-center gap-2 font-sans font-semibold text-sm tracking-[0.15em] uppercase text-adm-title">
            <PiFunnelSimple aria-hidden="true" /> Categories
          </p>
          {(["Visible", "Hidden / drafts"] as const).map((group, gi) => (
            <div key={group} className={gi ? "border-t border-adm-line mt-4 pt-4" : "mt-4"}>
              <p className="font-montserrat text-[11px] uppercase tracking-[0.15em] text-adm-muted px-2 mb-1">{group}</p>
              {categories.map((c) => {
                const on = category === c && (gi ? stockFilter === "Hidden" : stockFilter !== "Hidden");
                return (
                  <button
                    key={c}
                    onClick={() => {
                      setCategory(on ? "All" : c);
                      setStockFilter(gi && !on ? "Hidden" : "All");
                    }}
                    aria-pressed={on}
                    className={`w-full flex justify-between items-center h-9 px-2 rounded-lg font-montserrat text-sm transition-colors ${
                      on ? "bg-cookie/15 text-adm-accent" : "text-adm-fg/85 hover:bg-adm-raised"
                    }`}
                  >
                    {c}
                    <span className={`min-w-6 h-6 px-1.5 rounded-full text-xs flex items-center justify-center tabular-nums ${on ? "bg-cookie text-black" : "bg-adm-raised text-adm-muted"}`}>
                      {counts(gi === 0, c)}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
          <div className="border-t border-adm-line mt-4 pt-4">
            <p className="font-montserrat text-[11px] uppercase tracking-[0.15em] text-adm-muted px-2">Status</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {statusFilters.map((f) => (
                <button
                  key={f}
                  onClick={() => setStockFilter(f)}
                  aria-pressed={stockFilter === f}
                  className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full border font-montserrat text-[11px] transition-all active:scale-95 ${
                    stockFilter === f ? "bg-cookie text-black border-cookie" : "border-adm-line-strong text-adm-muted hover:border-cookie/50 hover:text-adm-fg"
                  }`}
                >
                  {f}
                  <span className="opacity-70 tabular-nums">{filterCount(f)}</span>
                </button>
              ))}
            </div>
          </div>
        </Panel>

        <div className="space-y-6 min-w-0">
          <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-2 gap-6">
            <Link
              href="/admin/releases"
              className="group relative overflow-hidden p-5 rounded-xl border border-adm-line bg-adm-surface transition-all duration-300 hover:-translate-y-1 hover:border-cookie/60 hover:shadow-[0_12px_30px_-12px_rgba(201,142,85,0.45)]"
            >
              <div className="flex justify-between items-center">
                <p className="flex items-center gap-2 text-adm-accent font-montserrat font-semibold tracking-[0.15em] text-xs uppercase">
                  <PiCalendar className="text-lg" aria-hidden="true" /> Next drop
                </p>
                {daysToNext !== null && (
                  <span className="rounded-full bg-cookie/15 text-adm-accent px-2.5 py-1 font-montserrat text-[11px] font-medium">
                    {daysToNext === 0 ? "Today" : `In ${daysToNext} day${daysToNext === 1 ? "" : "s"}`}
                  </span>
                )}
              </div>
              <p className="font-sans font-semibold text-xl md:text-2xl tracking-wide mt-3 text-adm-title">{next?.name ?? "No drop scheduled"}</p>
              <p className="font-serif italic text-sm text-adm-muted mt-1">{next ? formatRelease(next.release_at) : "Add one in Upcoming Releases"}</p>
              <PiArrowUpRight className="absolute bottom-4 right-4 text-adm-accent opacity-0 translate-y-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0" aria-hidden="true" />
            </Link>
            <Link
              href="/admin/releases"
              className="group relative overflow-hidden p-5 rounded-xl border border-adm-line bg-adm-surface flex justify-between items-center transition-all duration-300 hover:-translate-y-1 hover:border-cookie/60 hover:shadow-[0_12px_30px_-12px_rgba(201,142,85,0.45)]"
            >
              <div>
                <p className="flex items-center gap-2 text-adm-accent font-montserrat font-semibold tracking-[0.15em] text-xs uppercase">
                  <PiClock className="text-lg" aria-hidden="true" /> Scheduling queue
                </p>
                <p className="font-sans font-semibold text-xl md:text-2xl tracking-wide mt-3 text-adm-title">
                  {upcoming.length} upcoming release{upcoming.length === 1 ? "" : "s"}
                </p>
                <p className="font-montserrat text-xs text-adm-accent mt-1 group-hover:underline underline-offset-4">View calendar →</p>
              </div>
              <span className="size-14 rounded-2xl bg-cookie/15 text-adm-accent text-3xl flex items-center justify-center transition-all duration-300 group-hover:bg-cookie group-hover:text-black group-hover:rotate-6 group-hover:scale-110" aria-hidden="true">
                <PiCalendarCheck />
              </span>
            </Link>
          </div>

          <Panel className="overflow-hidden">
            <div className="p-4 flex flex-wrap items-center justify-between gap-3 border-b border-adm-line">
              <label className="flex items-center gap-2 bg-adm-bg border border-adm-line-strong focus-within:border-cookie h-10 px-3 rounded-md w-full md:w-[380px] transition-colors">
                <PiMagnifyingGlass className="text-lg text-adm-muted" aria-hidden="true" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={mode === "bundles" ? "Search bundles by ID or name" : "Search products by ID or name"}
                  aria-label="Filter products"
                  className="bg-transparent outline-none font-serif text-sm flex-1 placeholder:text-adm-muted"
                />
                {query && (
                  <button onClick={() => setQuery("")} aria-label="Clear search" className="text-adm-muted hover:text-adm-fg">
                    <PiX />
                  </button>
                )}
              </label>
              <p className="font-montserrat text-xs text-adm-muted">
                Showing <span className="text-adm-fg font-medium">{shown.length}</span> of {all.length}
              </p>
            </div>
            <div className="relative overflow-x-auto">
              <table className="w-full">
                <thead className="bg-adm-raised/50 border-b border-adm-line">
                  <tr>
                    <Th>ID</Th>
                    <Th>{mode === "bundles" ? "Bundle" : "Product"}</Th>
                    {mode === "products" && <Th>Type</Th>}
                    <Th>Price</Th>
                    {mode === "bundles" && <Th>MSRP</Th>}
                    <Th>Stock</Th>
                    <Th>Status</Th>
                    <Th>Visible</Th>
                    <Th>
                      <span className="sr-only">Actions</span>
                    </Th>
                  </tr>
                </thead>
                <tbody>
                  {loading &&
                    [0, 1, 2, 3].map((i) => (
                      <tr key={i}>
                        <td colSpan={9} className="px-4 py-2">
                          <div className="h-10 rounded-md bg-adm-raised animate-pulse" />
                        </td>
                      </tr>
                    ))}
                  {loadError && (
                    <tr>
                      <Td className="text-red-500">{loadError}</Td>
                    </tr>
                  )}
                  {!loading && shown.length === 0 && (
                    <tr>
                      <td colSpan={9} className="px-4 py-10 text-center font-serif italic text-adm-muted">
                        Nothing matches these filters.
                      </td>
                    </tr>
                  )}
                  {shown.map((p, i) => (
                    <tr key={p.productID} className={`group transition-colors hover:bg-adm-raised/50 ${i ? "border-t border-adm-line" : ""} ${p.visible ? "" : "opacity-60"}`}>
                      <Td className="font-montserrat text-xs text-adm-muted">{p.sku}</Td>
                      <Td>
                        <Link href={`/admin/${mode}/${p.productID}`} className="flex items-center gap-3 font-montserrat tracking-wide hover:text-adm-accent transition-colors">
                          <span className="size-10 rounded-lg overflow-hidden shrink-0 bg-adm-raised">
                            <Image src={p.imageUrl} alt="" width={40} height={40} className="size-10 object-cover transition-transform duration-300 group-hover:scale-110" />
                          </span>
                          {p.name}
                        </Link>
                      </Td>
                      {mode === "products" && (
                        <Td>
                          <span className="rounded-full bg-adm-raised px-2.5 py-1 font-montserrat text-[11px]">{p.category === "Coffee" ? "Coffee" : "Cake"}</span>
                        </Td>
                      )}
                      <Td className="font-semibold tabular-nums">{money(p.price)}</Td>
                      {mode === "bundles" && <Td className="line-through text-adm-muted">{p.msrp ? money(p.msrp) : "—"}</Td>}
                      <Td>
                        <div className="inline-flex items-center rounded-lg border border-adm-line-strong overflow-hidden">
                          <button
                            type="button"
                            onClick={() => updateInventory(p.productID, { stock: Math.max(0, p.stock - 1) })}
                            aria-label={`One less ${p.name}`}
                            className="size-8 flex items-center justify-center text-adm-muted hover:bg-cookie/15 hover:text-adm-accent transition-colors"
                          >
                            <PiMinus />
                          </button>
                          <input
                            type="number"
                            min={0}
                            value={p.stock}
                            onChange={(e) => updateInventory(p.productID, { stock: Math.max(0, Number(e.target.value)) })}
                            aria-label={`Stock for ${p.name}`}
                            className="w-12 h-8 bg-transparent text-center font-montserrat text-sm tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                          />
                          <button
                            type="button"
                            onClick={() => updateInventory(p.productID, { stock: p.stock + 1 })}
                            aria-label={`One more ${p.name}`}
                            className="size-8 flex items-center justify-center text-adm-muted hover:bg-cookie/15 hover:text-adm-accent transition-colors"
                          >
                            <PiPlus />
                          </button>
                        </div>
                      </Td>
                      <Td>
                        {!p.visible ? (
                          <Pill>Hidden</Pill>
                        ) : p.stock === 0 ? (
                          <Pill tone="danger">Out of stock</Pill>
                        ) : p.stock <= (p.lowStockAlert ?? LOW_STOCK) ? (
                          <Pill tone="warning">Low stock</Pill>
                        ) : (
                          <Pill tone="success">In stock</Pill>
                        )}
                      </Td>
                      <Td>
                        <Switch on={p.visible} onChange={(visible) => updateInventory(p.productID, { visible })} label={`Show ${p.name} in the store`} />
                      </Td>
                      <Td>
                        <Link
                          href={`/admin/${mode}/${p.productID}`}
                          aria-label={`Edit ${p.name}`}
                          className="size-8 rounded-lg flex items-center justify-center text-lg text-adm-muted hover:bg-cookie/15 hover:text-adm-accent transition-colors"
                        >
                          <PiPencilSimple />
                        </Link>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>
      </div>

      {editing && (
        <ProductForm
          product={editing}
          stock={products.find((i) => i.productID === editing.productID)?.stock ?? 20}
          visible={products.find((i) => i.productID === editing.productID)?.visible ?? true}
          isNew={!products.some((p) => p.productID === editing.productID)}
          onClose={() => setEditing(null)}
          onSave={async (product, stock, visible) => {
            if (products.some((p) => p.productID === product.productID)) {
              await updateProduct(product.productID, { stock, visible, price: product.price, name: product.name });
              setEditing(null);
              return null;
            }
            const err = await createProduct(product, stock, visible);
            if (!err) setEditing(null);
            return err;
          }}
        />
      )}
    </>
  );
}

function blankProduct(mode: "products" | "bundles"): Product {
  return {
    productID: Date.now() % 1_000_000,
    name: "",
    price: 9,
    tag: "NEW",
    description: "",
    imageUrl: imageChoices[0],
    category: mode === "bundles" ? "Bundles" : "Cakes",
    flavors: ["Classic"],
    size: mode === "bundles" ? "4-Pack" : "150ml",
    options: mode === "bundles" ? undefined : { label: "Size", values: ["Small", "Medium", "Large"] },
  };
}

function ProductForm({
  product,
  stock: initialStock,
  visible: initialVisible,
  isNew,
  onClose,
  onSave,
}: {
  product: Product;
  stock: number;
  visible: boolean;
  isNew: boolean;
  onClose: () => void;
  onSave: (p: Product, stock: number, visible: boolean) => Promise<string | null>;
}) {
  const [saving, setSaving] = useState(false);
  const [p, setP] = useState(product);
  const [stock, setStock] = useState(initialStock);
  const [visible, setVisible] = useState(initialVisible);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  // Upload a photo from the admin's computer to Storage and select it.
  async function uploadImage(file: File) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return setError("Use a JPG, PNG or WebP image.");
    if (file.size > 5 * 1024 * 1024) return setError("Image must be under 5 MB.");
    setUploading(true);
    setError("");
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
    const path = `product-${p.productID}/${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage.from("product-images").upload(path, file, { contentType: file.type });
    setUploading(false);
    if (upErr) return setError(friendlyError(upErr.message));
    const url = supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
    setUploaded((u) => [url, ...u]);
    setP((cur) => ({ ...cur, imageUrl: url }));
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Edit product">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!p.name.trim()) return setError("Name is required.");
          if (!(p.price > 0)) return setError("Price must be more than 0.");
          setSaving(true);
          const err = await onSave({ ...p, name: p.name.trim() }, stock, visible);
          setSaving(false);
          if (err) setError(err);
        }}
        className="bg-adm-surface border border-adm-line rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-4"
      >
        <div className="flex justify-between items-center">
          <h2 className="font-sans font-semibold text-xl tracking-[0.15em] uppercase">{product.name ? "Edit product" : "New product"}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-2xl">
            <PiX />
          </button>
        </div>
        <label className="block text-sm font-sans tracking-wider">
          Name
          <DarkInput value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} />
        </label>
        <div className="grid grid-cols-2 gap-4">
          <label className="block text-sm font-sans tracking-wider">
            Price ($)
            <DarkInput type="number" min={0} step="0.5" value={p.price} onChange={(e) => setP({ ...p, price: Number(e.target.value) })} />
          </label>
          <label className="block text-sm font-sans tracking-wider">
            Stock
            <DarkInput type="number" min={0} value={stock} onChange={(e) => setStock(Math.max(0, Number(e.target.value)))} />
          </label>
        </div>
        {isNew && (
          <>
            <label className="block text-sm font-sans tracking-wider">
              Category
              <select
                value={p.category}
                onChange={(e) => setP({ ...p, category: e.target.value as Category })}
                className="w-full h-10 bg-adm-bg border border-adm-line-strong rounded-md outline-none focus:border-cookie focus:ring-2 focus:ring-cookie/25 px-3 font-serif text-sm"
              >
                {(["Cakes", "Coffee", "Bundles", "Limited"] as Category[]).map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-sans tracking-wider">
              Short description
              <textarea
                value={p.description}
                onChange={(e) => setP({ ...p, description: e.target.value })}
                rows={3}
                className="w-full bg-adm-bg border border-adm-line-strong rounded-md outline-none focus:border-cookie focus:ring-2 focus:ring-cookie/25 px-3 py-2 font-serif text-sm"
              />
            </label>
            <fieldset>
              <legend className="text-sm font-sans tracking-wider">Photo</legend>
              <div className="grid grid-cols-5 gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="aspect-square border-2 border-dashed border-cookie flex flex-col items-center justify-center gap-1 text-xs text-cookie hover:bg-cookie/10 disabled:opacity-50"
                >
                  <PiUploadSimple className="text-2xl" aria-hidden="true" />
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
                {[...uploaded, ...imageChoices].map((src) => (
                  <button
                    type="button"
                    key={src}
                    onClick={() => setP({ ...p, imageUrl: src })}
                    className={`relative aspect-square border-2 ${p.imageUrl === src ? "border-cookie" : "border-transparent"}`}
                    aria-label={`Use ${src.split("/").pop()}`}
                  >
                    <Image src={src} alt="" fill sizes="80px" className="object-cover" />
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs opacity-60">Pick a photo or upload your own (JPG, PNG or WebP, up to 5 MB).</p>
            </fieldset>
          </>
        )}
        <label className="flex items-center gap-3 text-sm font-sans tracking-wider">
          <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} className="accent-[#c98e55] size-4" />
          Visible in the store
        </label>
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="px-4 h-10 border border-white/30 rounded-md text-sm">
            Cancel
          </button>
          <ButtonGold type="submit" disabled={saving || uploading}>
            {saving ? "Saving…" : "Save"}
          </ButtonGold>
        </div>
      </form>
    </div>
  );
}
