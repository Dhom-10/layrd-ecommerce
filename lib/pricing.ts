import { Product } from "@/types/models";

/** Price for one unit in the chosen size (or the base price). */
export function unitPrice(product: Product, variant?: string) {
  if (variant && product.sizePrices) {
    const p = product.sizePrices[variant.toUpperCase()];
    if (typeof p === "number" && !Number.isNaN(p)) return p;
  }
  return product.price;
}

/** The size picked by default: the regular size if there is one, so the listed price matches. */
export function defaultVariant(product: Product) {
  const values = product.options?.values ?? [];
  return values.find((v) => v.toLowerCase() === "regular") ?? values[0];
}
