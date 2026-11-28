"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { PiMagnifyingGlass, PiCalendar, PiClock, PiCalendarX, PiFunnelSimple, PiPencilSimple, PiX } from "react-icons/pi";
import { useAdmin } from "@/context/AdminContext";
import { products as baseProducts } from "@/lib/data";
import { LOW_STOCK, money, nextDrop } from "@/lib/adminData";
import { Category, Product } from "@/types/models";
import { ButtonGold, DarkInput, PageTitle, Panel, Pill, Td, Th } from "./ui";

type StockFilter = "All" | "In Stock" | "Low Stock" | "Out of Stock" | "Hidden";

const imageChoices = [
  "/images/fruit salad.jpg",
  "/images/tiramisu.jpg",
  "/images/Oreo cheesecake.jpg",
  "/images/Lotus cheesecake.jpg",
  "/images/Kinder bueno.jpg",
  "/images/Strawberry matcha.jpg",
  "/images/Single expresso.jpg",
  "/images/double expresso.jpg",
  "/images/classic bundle.jpg",
  "/images/expresso duo.jpg",
];

export default function ProductManager({ mode, startOpen = false }: { mode: "products" | "bundles"; startOpen?: boolean }) {
  const { inventory, updateInventory, customProducts, saveProduct } = useAdmin();
  const [query, setQuery] = useState("");
  const [stockFilter, setStockFilter] = useState<StockFilter>("All");
  const [category, setCategory] = useState<Category | "All">("All");
  const [editing, setEditing] = useState<Product | null>(startOpen ? blankProduct(mode) : null);

  const all = useMemo(
    () =>
      [...baseProducts, ...customProducts]
        .filter((p) => (mode === "bundles" ? p.category === "Bundles" : p.category !== "Bundles"))
        .map((p) => {
          const inv = inventory.find((i) => i.productID === p.productID);
          return { ...p, sku: inv?.sku ?? `#${p.productID}`, stock: inv?.stock ?? 0, visible: inv?.visible ?? true, msrp: inv?.msrp };
        }),
    [customProducts, inventory, mode]
  );

  const counts = (visible: boolean, c: Category) => all.filter((p) => p.visible === visible && p.category === c).length;
  const categories: Category[] = mode === "bundles" ? ["Bundles"] : ["Cakes", "Coffee", "Limited"];

  const shown = all.filter((p) => {
    const q = query.trim().toLowerCase();
    if (q && !`${p.sku} ${p.name}`.toLowerCase().includes(q)) return false;
    if (category !== "All" && p.category !== category) return false;
    if (stockFilter === "In Stock") return p.visible && p.stock > LOW_STOCK;
    if (stockFilter === "Low Stock") return p.visible && p.stock > 0 && p.stock <= LOW_STOCK;
    if (stockFilter === "Out of Stock") return p.stock === 0;
    if (stockFilter === "Hidden") return !p.visible;
    return true;
  });

  return (
    <>
      <PageTitle
        title={mode === "bundles" ? "Bundles" : "Product Catalog"}
        subtitle={
          mode === "bundles"
            ? "Create and manage product collections and pricing tiers"
            : "Manage inventory, monitor stock levels, and coordinate upcoming releases."
        }
        actions={<ButtonGold onClick={() => setEditing(blankProduct(mode))}>+ Add {mode === "bundles" ? "Bundle" : "Product"}</ButtonGold>}
      />

      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[205px_1fr] gap-6">
        {/* Categories sidebar */}
        <Panel className="p-4 h-fit">
          <p className="flex items-center gap-3 font-montserrat text-lg tracking-wider">
            <PiFunnelSimple aria-hidden="true" /> Categories
          </p>
          {(["VISIBLE", "HIDDEN / DRAFTS"] as const).map((group, gi) => (
            <div key={group} className={gi ? "border-t border-white/20 mt-4 pt-4" : "mt-4"}>
              <p className="font-serif text-white/80">{group}</p>
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    setCategory(category === c ? "All" : c);
                    setStockFilter(gi ? "Hidden" : "All");
                  }}
                  className={`w-full flex justify-between items-center pl-3 py-1 font-serif text-lg underline ${category === c ? "text-cookie" : ""}`}
                >
                  {c}
                  <span className="size-6 rounded-full bg-white/15 text-sm flex items-center justify-center no-underline">
                    {counts(gi === 0, c)}
                  </span>
                </button>
              ))}
            </div>
          ))}
          <div className="border-t border-white/20 mt-4 pt-4">
            <p className="font-serif text-lg text-white/80">Status Filter</p>
            <div className="flex flex-wrap gap-2 mt-3">
              {(["All", "In Stock", "Low Stock", "Out of Stock", "Hidden"] as StockFilter[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setStockFilter(f)}
                  className={`text-[10px] uppercase px-3 py-1.5 rounded-full border ${
                    stockFilter === f ? "border-cookie text-cookie" : "border-white/20 bg-white/10"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </Panel>

        <div className="space-y-6 min-w-0">
          <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-2 gap-6">
            <Panel className="p-5">
              <div className="flex justify-between items-center">
                <p className="flex items-center gap-2 text-cookie font-montserrat font-semibold tracking-[0.15em] text-sm">
                  <PiCalendar className="text-xl" aria-hidden="true" /> NEXT DROP
                </p>
                <Pill tone="warning">Pending</Pill>
              </div>
              <p className="font-serif font-semibold text-2xl md:text-[28px] mt-2">{nextDrop.name}</p>
              <p className="font-montserrat text-[11px] text-white/70 mt-1">{nextDrop.date}</p>
            </Panel>
            <Panel className="p-5 bg-gradient-to-r from-[#3f3f3f] via-[#3f3f3f] to-cookie flex justify-between">
              <div>
                <p className="flex items-center gap-2 text-cookie font-montserrat font-semibold tracking-[0.15em] text-sm">
                  <PiClock className="text-xl" aria-hidden="true" /> SCHEDULING QUEUE
                </p>
                <p className="font-serif font-semibold text-xl mt-2">{nextDrop.upcoming} Upcoming Releases</p>
                <a href="/admin/promotions?tab=events" className="font-montserrat text-[11px] text-cookie underline">
                  View Calendar →
                </a>
              </div>
              <PiCalendarX className="text-5xl text-white/70" aria-hidden="true" />
            </Panel>
          </div>

          <Panel>
            <div className="p-5">
              <label className="flex items-center gap-3 bg-[#4a4a4a] h-10 px-4 w-full md:w-[440px]">
                <PiMagnifyingGlass className="text-xl" aria-hidden="true" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter Product ID, Name..."
                  aria-label="Filter products"
                  className="bg-transparent outline-none font-serif text-sm flex-1"
                />
              </label>
            </div>
            <div className="relative overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[#2a2a2a]">
                  <tr>
                    <Th>ID</Th>
                    <Th>Product Name</Th>
                    <Th>Type</Th>
                    <Th>Price</Th>
                    {mode === "bundles" && <Th>MSRP</Th>}
                    <Th>Stock</Th>
                    <Th>Status</Th>
                    <Th>
                      <span className="sr-only">Actions</span>
                    </Th>
                  </tr>
                </thead>
                <tbody>
                  {shown.length === 0 && (
                    <tr>
                      <Td className="italic">No products match.</Td>
                    </tr>
                  )}
                  {shown.map((p, i) => (
                    <tr key={p.productID} className={i % 2 ? "bg-[#3f3f3f]" : "bg-[#4a4a4a]"}>
                      <Td>{p.sku}</Td>
                      <Td>
                        <span className="flex items-center gap-3 font-montserrat tracking-wider">
                          <Image src={p.imageUrl} alt="" width={32} height={32} className="w-8 h-8 object-cover" />
                          {p.name}
                        </span>
                      </Td>
                      <Td>{p.category === "Coffee" ? "Coffee" : p.category === "Bundles" ? "Bundle" : "Cake"}</Td>
                      <Td>{money(p.price)}</Td>
                      {mode === "bundles" && <Td className="line-through">{p.msrp ? money(p.msrp) : "—"}</Td>}
                      <Td>
                        <input
                          type="number"
                          min={0}
                          value={p.stock}
                          onChange={(e) => updateInventory(p.productID, { stock: Math.max(0, Number(e.target.value)) })}
                          aria-label={`Stock for ${p.name}`}
                          className="w-16 bg-[#2a2a2a] border border-white/20 rounded-sm px-2 py-1"
                        />
                      </Td>
                      <Td>
                        {!p.visible ? (
                          <Pill>Hidden</Pill>
                        ) : p.stock === 0 ? (
                          <Pill tone="danger">Out of stock</Pill>
                        ) : p.stock <= LOW_STOCK ? (
                          <Pill tone="warning">Low stock ({p.stock})</Pill>
                        ) : (
                          <Pill>{p.stock} in stock</Pill>
                        )}
                      </Td>
                      <Td>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => updateInventory(p.productID, { visible: !p.visible })}
                            className="text-xs underline text-cookie"
                          >
                            {p.visible ? "Hide" : "Show"}
                          </button>
                          <button onClick={() => setEditing(p)} aria-label={`Edit ${p.name}`} className="text-lg">
                            <PiPencilSimple />
                          </button>
                        </div>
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
          stock={inventory.find((i) => i.productID === editing.productID)?.stock ?? 20}
          visible={inventory.find((i) => i.productID === editing.productID)?.visible ?? true}
          isBase={baseProducts.some((p) => p.productID === editing.productID)}
          onClose={() => setEditing(null)}
          onSave={(product, stock, visible) => {
            if (baseProducts.some((p) => p.productID === product.productID)) {
              updateInventory(product.productID, { stock, visible });
            } else {
              saveProduct(product, stock, visible);
            }
            setEditing(null);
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
  isBase,
  onClose,
  onSave,
}: {
  product: Product;
  stock: number;
  visible: boolean;
  isBase: boolean;
  onClose: () => void;
  onSave: (p: Product, stock: number, visible: boolean) => void;
}) {
  const [p, setP] = useState(product);
  const [stock, setStock] = useState(initialStock);
  const [visible, setVisible] = useState(initialVisible);
  const [error, setError] = useState("");

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Edit product">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!p.name.trim()) return setError("Name is required.");
          if (!(p.price > 0)) return setError("Price must be more than 0.");
          onSave({ ...p, name: p.name.trim() }, stock, visible);
        }}
        className="bg-[#2a2a2a] border border-cookie w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-4"
      >
        <div className="flex justify-between items-center">
          <h2 className="font-sans font-semibold text-xl tracking-[0.15em] uppercase">{product.name ? "Edit product" : "New product"}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-2xl">
            <PiX />
          </button>
        </div>
        {isBase && (
          <p className="text-xs text-white/60 font-serif">Core catalogue item: name and price are managed in code. You can change stock and visibility.</p>
        )}
        <label className="block text-sm font-sans tracking-wider">
          Name
          <DarkInput value={p.name} disabled={isBase} onChange={(e) => setP({ ...p, name: e.target.value })} />
        </label>
        <div className="grid grid-cols-2 gap-4">
          <label className="block text-sm font-sans tracking-wider">
            Price ($)
            <DarkInput type="number" min={0} step="0.5" disabled={isBase} value={p.price} onChange={(e) => setP({ ...p, price: Number(e.target.value) })} />
          </label>
          <label className="block text-sm font-sans tracking-wider">
            Stock
            <DarkInput type="number" min={0} value={stock} onChange={(e) => setStock(Math.max(0, Number(e.target.value)))} />
          </label>
        </div>
        {!isBase && (
          <>
            <label className="block text-sm font-sans tracking-wider">
              Category
              <select
                value={p.category}
                onChange={(e) => setP({ ...p, category: e.target.value as Category })}
                className="w-full h-10 bg-[#2a2a2a] border border-cookie rounded-sm px-3 font-serif text-sm"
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
                className="w-full bg-[#2a2a2a] border border-cookie rounded-sm px-3 py-2 font-serif text-sm"
              />
            </label>
            <fieldset>
              <legend className="text-sm font-sans tracking-wider">Photo</legend>
              <div className="grid grid-cols-5 gap-2 mt-2">
                {imageChoices.map((src) => (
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
            </fieldset>
          </>
        )}
        <label className="flex items-center gap-3 text-sm font-sans tracking-wider">
          <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} className="accent-[#c98e55] size-4" />
          Visible in the store
        </label>
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="px-4 h-10 border border-white/30 rounded-sm text-sm">
            Cancel
          </button>
          <ButtonGold type="submit">Save</ButtonGold>
        </div>
      </form>
    </div>
  );
}
