"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PiCaretDown, PiCheck, PiFunnel, PiX } from "react-icons/pi";
import { useStoreProducts } from "@/lib/useStoreProducts";
import ProductCard from "@/app/components/ProductCard";
import Reveal from "@/app/components/Reveal";
import { Category, FlavorProfile, Product, SizeOption } from "@/types/models";

const categories: Category[] = ["Cakes", "Coffee", "Bundles", "Limited"];
const priceRanges = [
  { label: "Under $5", test: (p: number) => p < 5 },
  { label: "$6-15", test: (p: number) => p >= 5 && p <= 15 },
  { label: "$15+", test: (p: number) => p > 15 },
];
const sizes: SizeOption[] = ["150ml", "100ml", "50ml", "4-Pack", "6+ Pack"];
const flavors: FlavorProfile[] = ["Fruity", "Cookie", "Chocolatey", "Classic", "Creamy"];

type SortKey = "newest" | "price-asc" | "price-desc" | "name";
const sortLabels: Record<SortKey, string> = {
  newest: "Newest",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
  name: "Name",
};

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export default function Catalog({ initialCategory, query = "" }: { initialCategory?: string; query?: string }) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { products } = useStoreProducts();
  const [selectedCategories, setSelectedCategories] = useState<Category[]>(
    categories.includes(initialCategory as Category) ? [initialCategory as Category] : []
  );
  const [selectedPrices, setSelectedPrices] = useState<string[]>([]);
  const [useCustomPrice, setUseCustomPrice] = useState(false);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [selectedSizes, setSelectedSizes] = useState<SizeOption[]>([]);
  const [selectedFlavors, setSelectedFlavors] = useState<FlavorProfile[]>([]);
  const [sort, setSort] = useState<SortKey>("newest");
  const [sortOpen, setSortOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const result = products.filter((p: Product) => {
      if (q && !`${p.name} ${p.description} ${p.category} ${p.flavors.join(" ")}`.toLowerCase().includes(q)) return false;
      if (selectedCategories.length && !selectedCategories.includes(p.category)) return false;
      if (selectedPrices.length) {
        const match = priceRanges.some((r) => selectedPrices.includes(r.label) && r.test(p.price));
        if (!match) return false;
      }
      if (useCustomPrice) {
        if (minPrice && p.price < Number(minPrice)) return false;
        if (maxPrice && p.price > Number(maxPrice)) return false;
      }
      if (selectedSizes.length && !selectedSizes.includes(p.size)) return false;
      if (selectedFlavors.length && !p.flavors.some((f) => selectedFlavors.includes(f))) return false;
      return true;
    });

    switch (sort) {
      case "price-asc":
        return [...result].sort((a, b) => a.price - b.price);
      case "price-desc":
        return [...result].sort((a, b) => b.price - a.price);
      case "name":
        return [...result].sort((a, b) => a.name.localeCompare(b.name));
      default:
        return [...result].sort((a, b) => b.productID - a.productID);
    }
  }, [products, query, selectedCategories, selectedPrices, useCustomPrice, minPrice, maxPrice, selectedSizes, selectedFlavors, sort]);

  const clearAll = () => {
    setSelectedCategories([]);
    setSelectedPrices([]);
    setUseCustomPrice(false);
    setMinPrice("");
    setMaxPrice("");
    setSelectedSizes([]);
    setSelectedFlavors([]);
  };

  // Chips for every active filter, each one removable
  const chips: { label: string; remove: () => void }[] = [
    ...selectedCategories.map((c) => ({ label: c, remove: () => setSelectedCategories((s) => s.filter((x) => x !== c)) })),
    ...selectedPrices.map((p) => ({ label: p, remove: () => setSelectedPrices((s) => s.filter((x) => x !== p)) })),
    ...(useCustomPrice && (minPrice || maxPrice)
      ? [{ label: `$${minPrice || "0"} – $${maxPrice || "∞"}`, remove: () => { setUseCustomPrice(false); setMinPrice(""); setMaxPrice(""); } }]
      : []),
    ...selectedSizes.map((z) => ({ label: z, remove: () => setSelectedSizes((s) => s.filter((x) => x !== z)) })),
    ...selectedFlavors.map((f) => ({ label: f, remove: () => setSelectedFlavors((s) => s.filter((x) => x !== f)) })),
  ];

  // How many products have each option (ignores other filters, so counts stay stable)
  const countBy = (test: (p: Product) => boolean) => products.filter(test).length;

  // Rows of 3 with a divider line under each row (as in Figma)
  const rows: Product[][] = [];
  for (let i = 0; i < filtered.length; i += 3) rows.push(filtered.slice(i, i + 3));

  return (
    <main className="flex-1">
      {/* Title bar */}
      <section className="bg-black text-cream min-h-[90px] md:h-[147px] flex items-center py-5 md:py-0">
        <div className="w-full px-5 md:px-12 lg:px-[113px] flex flex-wrap gap-3 justify-between items-center">
          <h1 className="title text-xl md:text-4xl">{query ? `RESULTS FOR “${query}”` : "OUR TREATS"}</h1>
          <div className="relative">
            <button
              onClick={() => setSortOpen((o) => !o)}
              className="flex items-center gap-3 md:gap-8 font-serif italic text-base md:text-lg hover:text-cookie transition-colors"
              aria-expanded={sortOpen}
            >
              <span>
                <span className="font-semibold">Sort by:</span> {sortLabels[sort]}
              </span>
              <PiCaretDown className={`text-2xl transition-transform duration-300 ${sortOpen ? "rotate-180" : ""}`} />
            </button>
            {sortOpen && <button className="fixed inset-0 z-10 cursor-default" aria-label="Close sort menu" onClick={() => setSortOpen(false)} />}
            {sortOpen && (
              <ul className="store-toast absolute right-0 mt-2 w-60 bg-cream text-black border border-black z-20 shadow-xl">
                {(Object.keys(sortLabels) as SortKey[]).map((key) => (
                  <li key={key}>
                    <button
                      onClick={() => {
                        setSort(key);
                        setSortOpen(false);
                      }}
                      className={`w-full flex items-center justify-between text-left px-4 py-2.5 font-serif italic hover:bg-cream-dark transition-colors ${
                        sort === key ? "font-semibold text-choco" : ""
                      }`}
                    >
                      {sortLabels[key]}
                      {sort === key && <PiCheck aria-hidden="true" />}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      <div className="px-5 md:px-12 lg:px-[110px] py-8 md:py-[76px] flex flex-col lg:flex-row gap-8 justify-between">
        <button
          onClick={() => setFiltersOpen(true)}
          className="lg:hidden self-start flex items-center gap-2 border border-black px-4 py-2 btn-label text-sm"
        >
          <PiFunnel aria-hidden="true" /> Filters
        </button>

        {/* Filters (sidebar on desktop, drawer on mobile) */}
        {filtersOpen && <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setFiltersOpen(false)} />}
        <aside
          className={`bg-cream z-50 overflow-y-auto lg:overflow-visible lg:static lg:w-[260px] lg:shrink-0 lg:p-0 lg:block ${
            filtersOpen ? "fixed inset-y-0 left-0 w-[300px] p-6 block" : "hidden"
          }`}
        >
          <div className="flex justify-between items-center gap-3">
            <h2 className="font-sans font-semibold text-[32px] tracking-[0.15em] uppercase flex items-center gap-3">
              Filters
              {chips.length > 0 && (
                <span className="store-bump min-w-7 h-7 px-2 rounded-full bg-choco text-cream text-sm tracking-normal flex items-center justify-center">{chips.length}</span>
              )}
            </h2>
            <div className="flex items-center gap-3">
              {chips.length > 0 && (
                <button onClick={clearAll} className="font-serif italic underline underline-offset-4 hover:text-choco transition-colors">
                  Clear all
                </button>
              )}
              <button className="lg:hidden text-2xl" onClick={() => setFiltersOpen(false)} aria-label="Close filters">
                <PiX />
              </button>
            </div>
          </div>
          <div className="w-[179px] h-[3px] bg-cookie mt-1" />

          <FilterGroup title="category">
            {categories.map((c) => (
              <Checkbox
                key={c}
                label={c}
                count={countBy((p) => p.category === c)}
                checked={selectedCategories.includes(c)}
                onChange={() => setSelectedCategories((s) => toggle(s, c))}
              />
            ))}
          </FilterGroup>

          <FilterGroup title="Price">
            {priceRanges.map((r) => (
              <Checkbox
                key={r.label}
                label={r.label}
                count={countBy((p) => r.test(p.price))}
                checked={selectedPrices.includes(r.label)}
                onChange={() => setSelectedPrices((s) => toggle(s, r.label))}
              />
            ))}
            <div className="flex items-center gap-3">
              <CheckboxBox checked={useCustomPrice} onClick={() => setUseCustomPrice((v) => !v)} />
              <input
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value.replace(/[^\d.]/g, ""));
                  setUseCustomPrice(true);
                }}
                placeholder="Min"
                className="w-16 h-7 bg-field border border-black rounded-[2px] px-1.5 font-serif italic text-lg placeholder:text-placeholder outline-none focus:border-choco focus:ring-2 focus:ring-cookie/40 transition-colors"
              />
              <span className="font-serif italic text-2xl">-</span>
              <input
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value.replace(/[^\d.]/g, ""));
                  setUseCustomPrice(true);
                }}
                placeholder="Max"
                className="w-16 h-7 bg-field border border-black rounded-[2px] px-1.5 font-serif italic text-lg placeholder:text-placeholder outline-none focus:border-choco focus:ring-2 focus:ring-cookie/40 transition-colors"
              />
            </div>
          </FilterGroup>

          <FilterGroup title="Size">
            {sizes.map((s) => (
              <Checkbox
                key={s}
                label={s}
                count={countBy((p) => p.size === s)}
                checked={selectedSizes.includes(s)}
                onChange={() => setSelectedSizes((v) => toggle(v, s))}
              />
            ))}
          </FilterGroup>

          <FilterGroup title="Flavour Profile">
            {flavors.map((f) => (
              <Checkbox
                key={f}
                label={f}
                count={countBy((p) => p.flavors.includes(f))}
                checked={selectedFlavors.includes(f)}
                onChange={() => setSelectedFlavors((v) => toggle(v, f))}
              />
            ))}
          </FilterGroup>
          <button
            onClick={() => setFiltersOpen(false)}
            className="lg:hidden sticky bottom-0 mt-8 w-full h-11 bg-black text-cream btn-label text-sm hover:bg-choco transition-colors"
          >
            Show {filtered.length} items
          </button>
        </aside>

        {/* Product grid */}
        <section className="w-full lg:w-[858px]">
          {chips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {chips.map((chip) => (
                <button
                  key={chip.label}
                  onClick={chip.remove}
                  className="store-toast group inline-flex items-center gap-2 h-8 pl-3 pr-2 border border-black font-serif italic text-sm hover:bg-black hover:text-cream transition-colors"
                  aria-label={`Remove filter ${chip.label}`}
                >
                  {chip.label}
                  <PiX className="text-xs transition-transform group-hover:rotate-90" aria-hidden="true" />
                </button>
              ))}
              <button onClick={clearAll} className="font-serif italic text-sm underline underline-offset-4 hover:text-choco ml-1">
                Clear all
              </button>
            </div>
          )}
          <p className="font-serif italic text-sm mb-4">
            Showing {filtered.length} {filtered.length === 1 ? "item" : "items"}
            {query && (
              <>
                {" "}·{" "}
                <Link href="/products" className="underline">
                  clear search
                </Link>
              </>
            )}
          </p>
          {rows.length === 0 && (
            <div className="text-center py-20">
              <p className="heading-italic text-2xl">No treats match these filters.</p>
              <button
                onClick={clearAll}
                className="mt-6 underline font-serif italic text-lg hover:text-choco"
              >
                Clear filters
              </button>
            </div>
          )}
          {/* Mobile: simple 2-column grid */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:hidden">
            {filtered.map((product, i) => (
              <Reveal key={product.productID} delay={(i % 2) * 100}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>

          {/* Tablet/desktop: rows of 3 with a divider under each row (as in Figma) */}
          <div className="hidden sm:block">
            {rows.map((row, i) => (
              <div key={i} className="border-b-[3px] border-cookie pb-10 md:pb-[71px] mb-8 md:mb-[45px]">
                <div className="grid grid-cols-3 gap-6 md:gap-[70px]">
                  {row.map((product, j) => (
                    <Reveal key={product.productID} delay={j * 100}>
                      <ProductCard product={product} />
                    </Reveal>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-7">
      <h3 className="font-sans font-semibold text-[28px] tracking-[0.15em] uppercase mb-4">{title}</h3>
      <div className="flex flex-col gap-4">{children}</div>
    </div>
  );
}

function CheckboxBox({ checked, onClick }: { checked: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onClick}
      className={`size-6 border flex items-center justify-center shrink-0 transition-all duration-200 active:scale-90 ${
        checked ? "bg-black border-black text-cream" : "bg-transparent border-black group-hover:border-choco group-hover:bg-cream-dark"
      }`}
    >
      <PiCheck className={`text-base transition-all duration-200 ${checked ? "scale-100 opacity-100" : "scale-50 opacity-0"}`} />
    </button>
  );
}

function Checkbox({ label, checked, onChange, count }: { label: string; checked: boolean; onChange: () => void; count?: number }) {
  return (
    <div className="group flex items-center gap-3 select-none">
      <CheckboxBox checked={checked} onClick={onChange} />
      <button
        type="button"
        onClick={onChange}
        className={`flex-1 flex items-center justify-between gap-2 font-serif italic text-2xl tracking-[-0.02em] leading-none text-left transition-colors ${checked ? "text-choco" : "group-hover:text-choco"}`}
      >
        {label}
        {count !== undefined && <span className="font-sans not-italic text-xs tracking-normal text-black/40">{count}</span>}
      </button>
    </div>
  );
}
