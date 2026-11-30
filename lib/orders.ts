import "server-only";
import type Stripe from "stripe";
import { ensureDelivery } from "@/lib/doordash";
import { sendOrderConfirmation } from "@/lib/email";
import { stripe, supabaseAdmin } from "@/lib/server";

/**
 * Marks an order as paid after Stripe says the Checkout Session is paid, books the Dasher
 * and sends the confirmation e-mail. Safe to call more than once (the confirmation page and the
 * Stripe webhook both call it): only the first call sends the e-mail.
 */
export async function finalizePaidSession(session: Stripe.Checkout.Session, origin: string) {
  if (!supabaseAdmin) throw new Error("SUPABASE_SECRET_KEY is not set");
  const id = Number(session.metadata?.order_id);
  const token = session.metadata?.order_token;
  if (!id || !token) throw new Error("Session is not linked to an order");
  if (session.payment_status !== "paid") return { paid: false as const };

  const { data: justPaid, error } = await supabaseAdmin.rpc("confirm_order_payment", { p_id: id, p_token: token, p_ref: session.id });
  if (error) throw new Error(error.message);

  const { data: order } = await supabaseAdmin.rpc("get_order_by_token", { p_id: id, p_token: token });
  if (order?.deliveryMethod === "delivery" && order.status !== "cancelled") await ensureDelivery(order).catch(() => null);
  if (justPaid === true && order) {
    await sendOrderConfirmation(order, `${origin}/track?id=${id}&token=${token}`).catch(() => null);
  }
  return { paid: true as const, id, token };
}

/** Finds or creates the Stripe customer for a signed-in shopper so their cards can be saved. */
export async function stripeCustomerFor(userId: string | null, email: string) {
  if (!stripe || !supabaseAdmin || !userId) return null;
  const { data: profile } = await supabaseAdmin.from("profiles").select("stripe_customer_id, full_name").eq("id", userId).maybeSingle();
  if (profile?.stripe_customer_id) return profile.stripe_customer_id as string;
  const customer = await stripe.customers.create({
    email,
    name: (profile?.full_name as string | null) ?? undefined,
    metadata: { supabase_user_id: userId },
  });
  await supabaseAdmin.from("profiles").update({ stripe_customer_id: customer.id }).eq("id", userId);
  return customer.id;
}
