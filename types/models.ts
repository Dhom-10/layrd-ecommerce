export type Category = "Cakes" | "Coffee" | "Bundles" | "Limited";
export type FlavorProfile = "Fruity" | "Cookie" | "Chocolatey" | "Classic" | "Creamy";
export type SizeOption = "150ml" | "100ml" | "50ml" | "4-Pack" | "6+ Pack";

export interface Product {
  productID: number;
  name: string;
  price: number;
  tag: string;
  description: string;
  longDescription?: string;
  imageUrl: string;
  category: Category;
  flavors: FlavorProfile[];
  size: SizeOption;
  /** Options shown on the product page (e.g. Small / Medium / Large). */
  options?: { label: string; values: string[] };
  featured?: boolean;
  /** Price per size, keyed by upper-case size name (e.g. SMALL). Falls back to price. */
  sizePrices?: Record<string, number>;
  compareAtPrice?: number;
  lowStockAlert?: number;
  limitedUntil?: string;
  allergens?: string[];
  shelfLife?: string;
  sweetness?: number;
  gallery?: string[];
  tags?: string[];
}

export interface User {
  userID: number;
  name: string;
  email: string;
  passwords: string;
  phone: string;
  /** Defaults to "customer" when not set. */
  role?: "customer" | "admin" | "wholesale";
  /** Business name for wholesale partners. */
  company?: string;
}

export interface Customer extends User {
  customerId: number;
  address: string;
  loyaltypoints: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  /** Selected option (size or sweetness), if any. */
  variant?: string;
}

export interface Cart {
  cartId: number;
  items: CartItem[];
}

export interface Order {
  orderNumber: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  deliveryMethod: "delivery" | "pickup";
  customerName: string;
  email: string;
  createdAt: string;
}
