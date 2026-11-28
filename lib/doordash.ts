import "server-only";
import { createHmac } from "crypto";

/**
 * DoorDash Drive (v2) client.
 * - With DOORDASH_DEVELOPER_ID / DOORDASH_KEY_ID / DOORDASH_SIGNING_SECRET set, it calls the real API
 *   (sandbox keys = simulated Dashers, no real cost).
 * - Without them it runs a local simulation so the site still shows realistic delivery tracking.
 */

const BASE = "https://openapi.doordash.com/drive/v2";
const creds = {
  developerId: process.env.DOORDASH_DEVELOPER_ID,
  keyId: process.env.DOORDASH_KEY_ID,
  secret: process.env.DOORDASH_SIGNING_SECRET,
};
export const doordashEnabled = Boolean(creds.developerId && creds.keyId && creds.secret);

// Where Dashers pick up orders. Override in .env.local with the real kitchen address/phone.
const PICKUP_ADDRESS = process.env.DOORDASH_PICKUP_ADDRESS || "1301 16 Ave NW, Calgary, AB T2M 0L4, Canada";
const PICKUP_PHONE = process.env.DOORDASH_PICKUP_PHONE || "+14035550100";

export type DeliveryStatus =
  | "created"
  | "confirmed"
  | "enroute_to_pickup"
  | "arrived_at_pickup"
  | "picked_up"
  | "enroute_to_dropoff"
  | "arrived_at_dropoff"
  | "delivered"
  | "cancelled";

export interface DeliveryInfo {
  mode: "doordash" | "simulation";
  status: DeliveryStatus;
  trackingUrl?: string;
  dasherName?: string;
  pickupEta?: string;
  dropoffEta?: string;
  fee?: number;
  error?: string;
}

export interface DeliveryOrder {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  province?: string | null;
  postalCode?: string | null;
  total: number;
}

const b64url = (s: string | Buffer) => Buffer.from(s).toString("base64url");

function jwt() {
  const header = { alg: "HS256", typ: "JWT", "dd-ver": "DD-JWT-V1" };
  const now = Math.floor(Date.now() / 1000);
  const payload = { aud: "doordash", iss: creds.developerId, kid: creds.keyId, iat: now, exp: now + 300 };
  const unsigned = `${b64url(JSON.stringify(header))}.${b64url(JSON.stringify(payload))}`;
  const signature = createHmac("sha256", Buffer.from(creds.secret!, "base64url")).update(unsigned).digest("base64url");
  return `${unsigned}.${signature}`;
}

async function call(path: string, init?: RequestInit) {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${jwt()}`, "Content-Type": "application/json", ...(init?.headers ?? {}) },
    cache: "no-store",
  });
  const body = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, body };
}

/** DoorDash expects E.164 phone numbers. Canadian/US 10-digit numbers get +1. */
export function toE164(phone?: string | null) {
  const digits = (phone ?? "").replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  return PICKUP_PHONE;
}

export const externalId = (orderNumber: string) => `LAYRD-${orderNumber}`;

function fromApi(body: Record<string, unknown>): DeliveryInfo {
  return {
    mode: "doordash",
    status: (body.delivery_status as DeliveryStatus) ?? "created",
    trackingUrl: body.tracking_url as string | undefined,
    dasherName: body.dasher_name as string | undefined,
    pickupEta: body.pickup_time_estimated as string | undefined,
    dropoffEta: body.dropoff_time_estimated as string | undefined,
    fee: typeof body.fee === "number" ? body.fee / 100 : undefined,
  };
}

/** Local simulation: moves through the real DoorDash statuses based on time since the order. */
function simulate(order: DeliveryOrder): DeliveryInfo {
  const minutes = (Date.now() - new Date(order.createdAt).getTime()) / 60000;
  const steps: [number, DeliveryStatus][] = [
    [0, "created"],
    [1, "confirmed"],
    [3, "enroute_to_pickup"],
    [8, "picked_up"],
    [10, "enroute_to_dropoff"],
    [25, "arrived_at_dropoff"],
    [27, "delivered"],
  ];
  const status = [...steps].reverse().find(([m]) => minutes >= m)![1];
  const at = (m: number) => new Date(new Date(order.createdAt).getTime() + m * 60000).toISOString();
  return { mode: "simulation", status, dasherName: "Alex (simulated)", pickupEta: at(8), dropoffEta: at(27) };
}

/** Gets the delivery for an order, creating it at DoorDash the first time. Safe to call repeatedly. */
export async function ensureDelivery(order: DeliveryOrder): Promise<DeliveryInfo> {
  if (!doordashEnabled) return simulate(order);

  const id = externalId(order.orderNumber);
  const existing = await call(`/deliveries/${encodeURIComponent(id)}`);
  if (existing.ok) return fromApi(existing.body);

  const dropoff = [order.address, order.city, [order.province, order.postalCode].filter(Boolean).join(" "), "Canada"]
    .filter(Boolean)
    .join(", ");
  const created = await call("/deliveries", {
    method: "POST",
    body: JSON.stringify({
      external_delivery_id: id,
      pickup_address: PICKUP_ADDRESS,
      pickup_business_name: "LÄYRD",
      pickup_phone_number: PICKUP_PHONE,
      pickup_instructions: `Order #${order.orderNumber}`,
      dropoff_address: dropoff,
      dropoff_contact_given_name: order.customerName,
      dropoff_phone_number: toE164(order.phone),
      order_value: Math.round(Number(order.total) * 100),
    }),
  });
  if (created.ok) return fromApi(created.body);

  const message = (created.body?.message as string) ?? `DoorDash error ${created.status}`;
  return { mode: "doordash", status: "created", error: message };
}
