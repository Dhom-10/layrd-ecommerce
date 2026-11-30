import "server-only";
import { createClient } from "@supabase/supabase-js";
import Stripe from "stripe";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/supabase";

/** Server-only helpers. Secret keys come from environment variables and never reach the browser. */

export const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

/** Public client used on the server (same permissions as a visitor). */
export const supabasePublic = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } });

/** Privileged client — only used to mark an order as paid after Stripe confirms it. */
export const supabaseAdmin = process.env.SUPABASE_SECRET_KEY
  ? createClient(SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } })
  : null;

export interface OrderSummary {
  id: number;
  orderNumber: string;
  paymentStatus: string;
  status: string;
  cancelReason: string | null;
  total: number;
  email: string;
}

export async function getOrder(id: number, token: string): Promise<OrderSummary | null> {
  const { data, error } = await supabasePublic.rpc("get_order_by_token", { p_id: id, p_token: token });
  if (error || !data) return null;
  return data as OrderSummary;
}
