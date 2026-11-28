"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PiCaretDown, PiCheck, PiFunnel, PiX } from "react-icons/pi";
import { useStoreProducts } from "@/lib/useStoreProducts";
import ProductCard from "@/app/components/ProductCard";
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
              className="flex items-center gap-3 md:gap-8 font-serif italic text-base md:text-lg"
              aria-expanded={sortOpen}
            >
              <span>
                <span className="font-semibold">Sort by:</span> {sortLabels[sort]}
              </span>
              <PiCaretDown className="text-2xl" />
            </button>
            {sortOpen && (
              <ul className="absolute right-0 mt-2 w-56 bg-cream text-black border border-black z-20">
                {(Object.keys(sortLabels) as SortKey[]).map((key) => (
                  <li key={key}>
                    <button
                      onClick={() => {
                        setSort(key);
                        setSortOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2 font-serif italic hover:bg-cream-dark ${
                        sort === key ? "font-semibold" : ""
                      }`}
                    >
                      {sortLabels[key]}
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
          <div className="flex justify-between items-center">
            <h2 className="font-sans font-semibold text-[32px] tracking-[0.15em] uppercase">Filters</h2>
            <button className="lg:hidden text-2xl" onClick={() => setFiltersOpen(false)} aria-label="Close filters">
              <PiX />
            </button>
          </div>
          <div className="w-[179px] h-[3px] bg-cookie mt-1" />

          <FilterGroup title="category">
            {categories.map((c) => (
              <Checkbox
                key={c}
                label={c}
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
                className="w-16 h-6 bg-field border border-black rounded-[2px] px-1 font-serif italic text-lg placeholder:text-placeholder outline-none"
              />
              <span className="font-serif italic text-2xl">-</span>
              <input
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value.replace(/[^\d.]/g, ""));
                  setUseCustomPrice(true);
                }}
                placeholder="Max"
                className="w-16 h-6 bg-field border border-black rounded-[2px] px-1 font-serif italic text-lg placeholder:text-placeholder outline-none"
              />
            </div>
          </FilterGroup>

          <FilterGroup title="Size">
            {sizes.map((s) => (
              <Checkbox
                key={s}
                label={s}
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
                checked={selectedFlavors.includes(f)}
                onChange={() => setSelectedFlavors((v) => toggle(v, f))}
              />
            ))}
          </FilterGroup>
          <button
            onClick={() => setFiltersOpen(false)}
            className="lg:hidden mt-8 w-full h-11 bg-black text-cream btn-label text-sm"
          >
            Show {filtered.length} items
          </button>
        </aside>

        {/* Product grid */}
        <section className="w-full lg:w-[858px]">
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
                onClick={() => {
                  setSelectedCategories([]);
                  setSelectedPrices([]);
                  setUseCustomPrice(false);
                  setMinPrice("");
                  setMaxPrice("");
                  setSelectedSizes([]);
                  setSelectedFlavors([]);
                }}
                className="mt-6 underline font-serif italic text-lg"
              >
                Clear filters
              </button>
            </div>
          )}
          {/* Mobile: simple 2-column grid */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:hidden">
            {filtered.map((product) => (
              <ProductCard key={product.productID} product={product} />
            ))}
          </div>

          {/* Tablet/desktop: rows of 3 with a divider under each row (as in Figma) */}
          <div className="hidden sm:block">
            {rows.map((row, i) => (
              <div key={i} className="border-b-[3px] border-cookie pb-10 md:pb-[71px] mb-8 md:mb-[45px]">
                <div className="grid grid-cols-3 gap-6 md:gap-[70px]">
                  {row.map((product) => (
                    <ProductCard key={product.productID} product={product} />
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
      className={`size-6 border border-black flex items-center justify-center shrink-0 ${
        checked ? "bg-black text-cream" : "bg-transparent"
      }`}
    >
      {checked && <PiCheck className="text-base" />}
    </button>
  );
}

function Checkbox({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <CheckboxBox checked={checked} onClick={onChange} />
      <button type="button" onClick={onChange} className="font-serif italic text-2xl tracking-[-0.02em] leading-none">
        {label}
      </button>
    </div>
  );
}
