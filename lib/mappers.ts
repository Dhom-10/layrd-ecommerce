import { Category, FlavorProfile, Product, SizeOption } from "@/types/models";

/** Row shape of public.products in Supabase */
export interface ProductRow {
  id: number;
  name: string;
  price: number | string;
  wholesale_price?: number | string;
  wholesale_min_qty?: number;
  tag: string;
  description: string;
  long_description: string | null;
  image_url: string;
  category: "cakes" | "coffee" | "bundles";
  flavors: string[];
  pack_size: string;
  sizes: string[] | null;
  added_order: number;
  stock: number;
  active: boolean;
  size_prices?: Record<string, number | string> | null;
  compare_at_price?: number | string | null;
  low_stock_alert?: number;
  featured?: boolean;
  limited_until?: string | null;
  allergens?: string[];
  shelf_life?: string;
  sweetness?: number;
  gallery?: string[];
  tags?: string[];
}

/** Columns the public may read (wholesale price/minimum are hidden from the public API). */
export const PUBLIC_PRODUCT_COLUMNS =
  "id, name, description, long_description, price, compare_at_price, size_prices, sizes, category, image_url, gallery, stock, low_stock_alert, active, featured, tag, tags, flavors, sweetness, shelf_life, allergens, pack_size, limited_until, added_order, created_at";

const title = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

export function rowToProduct(r: ProductRow): Product & { stock: number; visible: boolean; wholesalePrice: number; wholesaleMinQty: number } {
  const category: Category =
    r.tag === "LIMITED" ? "Limited" : r.category === "cakes" ? "Cakes" : r.category === "coffee" ? "Coffee" : "Bundles";
  return {
    productID: r.id,
    name: r.name,
    price: Number(r.price),
    tag: r.tag ?? "",
    description: r.description ?? "",
    longDescription: r.long_description ?? undefined,
    imageUrl: r.image_url,
    category,
    flavors: (r.flavors ?? []).map(title) as FlavorProfile[],
    size: (r.pack_size ?? "150ml") as SizeOption,
    options: r.sizes?.length
      ? { label: "Size", values: r.sizes.map(title) }
      : r.category === "coffee"
        ? { label: "Sweetness", values: ["Regular", "Sugar", "No Sugar"] }
        : undefined,
    stock: r.stock,
    visible: r.active,
    featured: r.featured ?? false,
    sizePrices: r.size_prices
      ? Object.fromEntries(Object.entries(r.size_prices).map(([k, v]) => [k.toUpperCase(), Number(v)]))
      : undefined,
    compareAtPrice: r.compare_at_price != null ? Number(r.compare_at_price) : undefined,
    lowStockAlert: r.low_stock_alert ?? 20,
    limitedUntil: r.limited_until ?? undefined,
    allergens: r.allergens ?? [],
    shelfLife: r.shelf_life ?? "Refrigeration required",
    sweetness: r.sweetness ?? 3,
    gallery: r.gallery ?? [],
    tags: r.tags ?? [],
    wholesalePrice: Number(r.wholesale_price ?? 0),
    wholesaleMinQty: r.wholesale_min_qty ?? 12,
  };
}

/** Turns a Supabase/Postgres error into a short message for customers. */
export function friendlyError(e: unknown): string {
  const msg = (e as { message?: string })?.message ?? String(e);
  return msg.replace(/^.*?ERROR:\s*/, "").replace(/\s*\(SQLSTATE.*$/, "");
}
