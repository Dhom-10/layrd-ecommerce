/**
 * Shared admin/wholesale types, plus a few display-only defaults (events, next drop, volume tiers).
 * Orders, products, customers and coupons come from Supabase (see context/AdminContext.tsx).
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






export const seedEvents: PromoEvent[] = [
  { id: "EV-1", name: "Pistachio Tiramisu Launch", date: "2026-08-01", description: "New limited flavour drop with 10% off for members.", status: "Upcoming" },
  { id: "EV-2", name: "Holiday Bundle Week", date: "2026-12-15", description: "Classic bundle at $26 and free delivery over $40.", status: "Upcoming" },
  { id: "EV-3", name: "Canada Day Sale", date: "2026-07-01", description: "20% off everything for one day.", status: "Ended" },
];


export const LOW_STOCK = 20;


export const nextDrop = { name: "Pistachio Tiramisu", date: "Saturday, Aug. 01, 2026 - 12:00 AM", upcoming: 3 };



/** Wholesale pricing */
export const wholesaleTiers = [
  { tier: "Tier 1", min: 50, discount: 5 },
  { tier: "Tier 2", min: 150, discount: 12 },
  { tier: "Tier 3", min: 300, discount: 18 },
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
