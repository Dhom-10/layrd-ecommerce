import { AdminOrderFull, AdminProduct } from "@/context/AdminContext";

export interface CustomerSummary {
  id: string;
  name: string;
  email: string;
  orders: number;
  totalSpent: number;
  type: "Retail" | "Wholesale";
  lastOrder: string;
}

const counted = (o: AdminOrderFull) => o.countsAsRevenue && o.status !== "Refunded";

/** Groups orders by customer email. */
export function summarizeCustomers(orders: AdminOrderFull[]): CustomerSummary[] {
  const map = new Map<string, CustomerSummary>();
  orders.forEach((o) => {
    const key = o.email.toLowerCase();
    const c = map.get(key) ?? {
      id: "",
      name: o.customer,
      email: o.email,
      orders: 0,
      totalSpent: 0,
      type: o.wholesale ? "Wholesale" : "Retail",
      lastOrder: o.date,
    };
    c.orders += 1;
    if (counted(o)) c.totalSpent += o.amount;
    if (o.wholesale) c.type = "Wholesale";
    if (o.date > c.lastOrder) c.lastOrder = o.date;
    map.set(key, c);
  });
  return [...map.values()]
    .sort((a, b) => b.totalSpent - a.totalSpent)
    .map((c, i) => ({ ...c, id: `${c.type === "Wholesale" ? "#Wh" : "#C"}-${i + 1}` }));
}

export function revenue(orders: AdminOrderFull[]) {
  return orders.filter(counted).reduce((n, o) => n + o.amount, 0);
}

/** % change between the last 7 days and the 7 days before. */
export function weekChange(orders: AdminOrderFull[], value: (list: AdminOrderFull[]) => number) {
  const now = Date.now();
  const week = 7 * 864e5;
  const thisWeek = orders.filter((o) => now - new Date(o.date).getTime() < week);
  const lastWeek = orders.filter((o) => {
    const age = now - new Date(o.date).getTime();
    return age >= week && age < 2 * week;
  });
  const a = value(thisWeek);
  const b = value(lastWeek);
  if (!b) return a ? 100 : 0;
  return ((a - b) / b) * 100;
}

export type RevenueRange = "Daily" | "Weekly" | "Monthly" | "Yearly";

export interface RevenuePoint {
  /** Short label for the x axis */
  label: string;
  /** Longer label for the tooltip (includes the year) */
  fullLabel: string;
  value: number;
  orders: number;
}

/**
 * Revenue grouped into buckets for the chart.
 * Daily = last 7 days, Weekly = last 8 weeks, Monthly = last 6 months,
 * Yearly = the 12 months of `year` (defaults to this year).
 */
export function revenueSeries(orders: AdminOrderFull[], range: RevenueRange, year = new Date().getFullYear()): RevenuePoint[] {
  const now = new Date();
  const buckets: { label: string; fullLabel: string; start: Date; end: Date }[] = [];
  const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-CA", o);
  if (range === "Daily") {
    for (let i = 6; i >= 0; i--) {
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const end = new Date(start.getTime() + 864e5);
      buckets.push({ label: fmt(start, { weekday: "short" }), fullLabel: fmt(start, { weekday: "long", month: "short", day: "numeric", year: "numeric" }), start, end });
    }
  } else if (range === "Weekly") {
    for (let i = 7; i >= 0; i--) {
      const end = new Date(now.getTime() - i * 7 * 864e5 + 864e5);
      const start = new Date(end.getTime() - 7 * 864e5);
      buckets.push({ label: fmt(start, { month: "short", day: "numeric" }), fullLabel: `Week of ${fmt(start, { month: "short", day: "numeric", year: "numeric" })}`, start, end });
    }
  } else if (range === "Monthly") {
    for (let i = 5; i >= 0; i--) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      buckets.push({ label: fmt(start, { month: "short" }), fullLabel: fmt(start, { month: "long", year: "numeric" }), start, end });
    }
  } else {
    for (let m = 0; m < 12; m++) {
      const start = new Date(year, m, 1);
      const end = new Date(year, m + 1, 1);
      buckets.push({ label: fmt(start, { month: "short" }), fullLabel: fmt(start, { month: "long", year: "numeric" }), start, end });
    }
  }
  return buckets.map((b) => {
    const inside = orders.filter((o) => counted(o) && new Date(o.date) >= b.start && new Date(o.date) < b.end);
    return { label: b.label, fullLabel: b.fullLabel, value: inside.reduce((n, o) => n + o.amount, 0), orders: inside.length };
  });
}

/** Years that have at least one order, plus the current year, newest first. */
export function orderYears(orders: AdminOrderFull[]) {
  const years = new Set([new Date().getFullYear(), ...orders.map((o) => new Date(o.date).getFullYear())]);
  return [...years].sort((a, b) => b - a);
}

export function productSales(orders: AdminOrderFull[], products: AdminProduct[]) {
  const map = new Map<number, { units: number; revenue: number }>();
  orders.filter(counted).forEach((o) =>
    o.lines.forEach((l) => {
      const s = map.get(l.productId) ?? { units: 0, revenue: 0 };
      s.units += l.quantity;
      s.revenue += l.lineTotal;
      map.set(l.productId, s);
    })
  );
  return products
    .map((p) => ({ product: p, ...(map.get(p.productID) ?? { units: 0, revenue: 0 }) }))
    .sort((a, b) => b.units - a.units);
}

export function peakHour(orders: AdminOrderFull[]) {
  const hours = new Array(24).fill(0);
  orders.forEach((o) => (hours[new Date(o.date).getHours()] += 1));
  const max = Math.max(...hours);
  if (!max) return "—";
  const h = hours.indexOf(max);
  return new Date(2026, 0, 1, h).toLocaleTimeString("en-CA", { hour: "numeric" });
}
