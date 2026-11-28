/**
 * Mock data for the admin dashboard and wholesale portal.
 * Swap these for API calls once the backend is connected.
 */

export type OrderStatus = "Processing" | "Out for delivery" | "Delivered" | "Pending Payment" | "Refunded";

export interface AdminOrder {
  id: string;
  customer: string;
  email: string;
  date: string; // ISO
  status: OrderStatus;
  amount: number;
  items: number;
  wholesale?: boolean;
}

export interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  orders: number;
  totalSpent: number;
  type: "Retail" | "Wholesale";
  starred: boolean;
}

export interface Coupon {
  code: string;
  type: "percent" | "fixed";
  value: number;
  used: number;
  limit: number;
  perUser: number;
  minOrder: number;
  start: string;
  expiry: string; // "" = no expiry
  active: boolean;
}

export interface PromoEvent {
  id: string;
  name: string;
  date: string;
  description: string;
  status: "Upcoming" | "Live" | "Ended";
}

export interface InventoryItem {
  productID: number;
  sku: string;
  stock: number;
  visible: boolean;
  msrp?: number;
}

export interface Alert {
  id: string;
  title: string;
  body: string;
  ago: string;
  tone: "danger" | "warning" | "info";
  href: string;
}

const today = new Date();
const daysAgo = (d: number, h = 10, m = 10) => {
  const date = new Date(today);
  date.setDate(date.getDate() - d);
  date.setHours(h, m, 0, 0);
  return date.toISOString();
};

export const seedOrders: AdminOrder[] = [
  { id: "#ORD-123", customer: "John Doe", email: "john.doe@gmail.com", date: daysAgo(0, 10, 10), status: "Processing", amount: 9, items: 1 },
  { id: "#ORD-122", customer: "Jane Doe", email: "jane.doe@yahoo.com", date: daysAgo(0, 9, 9), status: "Out for delivery", amount: 25, items: 3 },
  { id: "#ORD-121", customer: "Aaron Boyd", email: "aaron.boyd@gmail.com", date: daysAgo(1, 23, 11), status: "Delivered", amount: 123, items: 14 },
  { id: "#ORD-120", customer: "Daryl Person", email: "daryl@outlook.com", date: daysAgo(4, 5, 55), status: "Pending Payment", amount: 111.11, items: 12 },
  { id: "#ORD-W-91", customer: "Wholesale Co.", email: "companyco@company.com", date: daysAgo(12, 12, 12), status: "Delivered", amount: 1234.56, items: 150, wholesale: true },
  { id: "#ORD-119", customer: "Charlie Charles", email: "charlie1999@outlook.com", date: daysAgo(14, 14, 30), status: "Delivered", amount: 48, items: 6 },
  { id: "#ORD-W-90", customer: "Café Aroma", email: "cafe.aroma@coffee.com", date: daysAgo(20, 9, 0), status: "Delivered", amount: 486, items: 150, wholesale: true },
];

export const seedCustomers: AdminCustomer[] = [
  { id: "#C-1", name: "John Doe", email: "john.doe@gmail.com", orders: 10, totalSpent: 150.49, type: "Retail", starred: true },
  { id: "#C-2", name: "Jane Doe", email: "jane.doe@yahoo.com", orders: 1, totalSpent: 10, type: "Retail", starred: true },
  { id: "#Wh-1", name: "Company Co.", email: "companyco@company.com", orders: 123, totalSpent: 1230, type: "Wholesale", starred: false },
  { id: "#C-3", name: "Charlie Charles", email: "charlie1999@outlook.com", orders: 12, totalSpent: 150, type: "Retail", starred: false },
  { id: "#Wh-2", name: "Café Aroma", email: "cafe.aroma@coffee.com", orders: 26, totalSpent: 5230, type: "Wholesale", starred: false },
];

export const seedCoupons: Coupon[] = [
  { code: "LAYRD10", type: "percent", value: 10, used: 34, limit: 100, perUser: 1, minOrder: 0, start: "2026-01-01", expiry: "2026-12-31", active: true },
  { code: "WELCOME", type: "percent", value: 15, used: 12, limit: 1000, perUser: 1, minOrder: 0, start: "2026-01-01", expiry: "", active: true },
  { code: "5OFF", type: "fixed", value: 5, used: 1, limit: 1000, perUser: 1, minOrder: 20, start: "2026-01-01", expiry: "2026-03-01", active: false },
  { code: "CANADA-DAY", type: "percent", value: 20, used: 500, limit: 500, perUser: 1, minOrder: 0, start: "2026-07-01", expiry: "2026-08-01", active: false },
];

export const seedEvents: PromoEvent[] = [
  { id: "EV-1", name: "Pistachio Tiramisu Launch", date: "2026-08-01", description: "New limited flavour drop with 10% off for members.", status: "Upcoming" },
  { id: "EV-2", name: "Holiday Bundle Week", date: "2026-12-15", description: "Classic bundle at $26 and free delivery over $40.", status: "Upcoming" },
  { id: "EV-3", name: "Canada Day Sale", date: "2026-07-01", description: "20% off everything for one day.", status: "Ended" },
];

export const seedInventory: InventoryItem[] = [
  { productID: 1, sku: "#CA-5", stock: 18, visible: true },
  { productID: 2, sku: "#CO-1", stock: 6, visible: true },
  { productID: 3, sku: "#CA-2", stock: 25, visible: true },
  { productID: 4, sku: "#CA-1", stock: 35, visible: true },
  { productID: 5, sku: "#CA-3", stock: 40, visible: true },
  { productID: 6, sku: "#CA-4", stock: 12, visible: true },
  { productID: 7, sku: "#CA-6", stock: 30, visible: true },
  { productID: 8, sku: "#CO-2", stock: 60, visible: true },
  { productID: 9, sku: "#BD-2", stock: 15, visible: true, msrp: 34 },
  { productID: 10, sku: "#BD-3", stock: 22, visible: true, msrp: 8 },
  { productID: 11, sku: "#BD-1", stock: 35, visible: true, msrp: 16 },
];

export const LOW_STOCK = 20;

export const alerts: Alert[] = [
  { id: "A1", title: "Refund Request", body: "Customer #C-3, Charlie Charles requested a refund for order #ORD-119.", ago: "2h ago", tone: "danger", href: "/admin/orders" },
  { id: "A2", title: "Event Order Form", body: "New catering inquiry from Business Co. for July 30, 2026, with 150 estimated guests.", ago: "1d ago", tone: "warning", href: "/admin/promotions" },
  { id: "A3", title: "Low stock", body: "Single Espresso (6 left) and Kinder Bueno (12 left) are below the stock threshold.", ago: "1w ago", tone: "info", href: "/admin/products" },
];

export const nextDrop = { name: "Pistachio Tiramisu", date: "Saturday, Aug. 01, 2026 - 12:00 AM", upcoming: 3 };

/** Daily revenue for the last 7 days, weekly for 8 weeks, monthly for 6 months. */
export const revenueSeries = {
  Daily: [
    { label: "Sat", value: 4600 },
    { label: "Sun", value: 4450 },
    { label: "Mon", value: 5100 },
    { label: "Tue", value: 7300 },
    { label: "Wed", value: 9100 },
    { label: "Thu", value: 10400 },
    { label: "Fri", value: 10900 },
  ],
  Weekly: [
    { label: "W1", value: 21000 },
    { label: "W2", value: 23500 },
    { label: "W3", value: 22800 },
    { label: "W4", value: 26200 },
    { label: "W5", value: 29000 },
    { label: "W6", value: 31500 },
    { label: "W7", value: 30100 },
    { label: "W8", value: 34800 },
  ],
  Monthly: [
    { label: "Jun", value: 82000 },
    { label: "Jul", value: 96000 },
    { label: "Aug", value: 91000 },
    { label: "Sep", value: 104000 },
    { label: "Oct", value: 118000 },
    { label: "Nov", value: 126000 },
  ],
};

export const bestSelling = [
  { name: "Fruit Salad", units: 300, revenue: 5000, share: 30, color: "#c084fc" },
  { name: "Others", units: 350, revenue: 5000, share: 35, color: "#2563eb" },
  { name: "Single Espresso", units: 200, revenue: 800, share: 20, color: "#fb923c" },
  { name: "Tiramisu", units: 150, revenue: 2500, share: 15, color: "#22c55e" },
];

/** Wholesale pricing */
export const wholesaleTiers = [
  { tier: "Tier 1", min: 50, discount: 5 },
  { tier: "Tier 2", min: 150, discount: 12 },
  { tier: "Tier 3", min: 300, discount: 18 },
];

export const wholesaleOrders = [
  { id: "#WO-123", cans: 150, date: daysAgo(0, 10, 10), status: "Processing" as OrderStatus, total: 486, recurring: true },
  { id: "#WO-122", cans: 80, date: daysAgo(0, 9, 9), status: "Out for delivery" as OrderStatus, total: 259.2, recurring: false },
  { id: "#WO-121", cans: 150, date: daysAgo(1, 23, 11), status: "Delivered" as OrderStatus, total: 486, recurring: true },
  { id: "#WO-120", cans: 120, date: daysAgo(4, 5, 55), status: "Pending Payment" as OrderStatus, total: 388.8, recurring: false },
  { id: "#WO-91", cans: 120, date: daysAgo(12, 12, 12), status: "Delivered" as OrderStatus, total: 324, recurring: true },
];

export function formatDate(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const time = d.toLocaleTimeString("en-CA", { hour: "numeric", minute: "2-digit" });
  const sameDay = d.toDateString() === now.toDateString();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (sameDay) return `Today, ${time}`;
  if (d.toDateString() === yesterday.toDateString()) return `Yesterday, ${time}`;
  return `${d.toLocaleDateString("en-CA")}, ${time}`;
}

export const money = (n: number) =>
  `$${n.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
