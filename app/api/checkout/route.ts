import { sendOrderConfirmation } from "@/lib/email";
import { ensureDelivery } from "@/lib/doordash";
import { stripeCustomerFor } from "@/lib/orders";
import { getOrder, stripe, supabaseAdmin, supabasePublic } from "@/lib/server";

/**
 * Starts payment for an order that was already created by place_order.
 * - With STRIPE_SECRET_KEY set: returns a Stripe Checkout URL. Stripe Checkout shows card, Apple Pay and
 *   Google Pay (turn the wallets on in Stripe → Settings → Payment methods). Signed-in customers can save their card.
 * - Without it: marks the order as a test payment so the demo still works end to end.
 */
export async function POST(request: Request) {
  const { id, token } = await request.json().catch(() => ({}));
  if (!Number.isInteger(id) || typeof token !== "string") {
    return Response.json({ error: "Invalid order" }, { status: 400 });
  }

  const order = await getOrder(id, token);
  if (!order) return Response.json({ error: "Order not found" }, { status: 404 });
  if (order.paymentStatus !== "unpaid") return Response.json({ error: "This order is already paid" }, { status: 409 });
  if (order.status === "cancelled") {
    return Response.json(
      { error: order.cancelReason === "expired" ? "This order expired because it wasn't paid in time. Please order again." : "This order was cancelled." },
      { status: 410 }
    );
  }

  const origin = request.headers.get("origin") ?? new URL(request.url).origin;
  const confirmUrl = `${origin}/order-confirmation?id=${id}&token=${token}`;

  if (stripe) {
    // Signed-in shoppers get a Stripe customer so Checkout can save and reuse their card
    let customer: string | null = null;
    if (supabaseAdmin) {
      const { data: row } = await supabaseAdmin.from("orders").select("user_id").eq("id", id).maybeSingle();
      customer = await stripeCustomerFor((row?.user_id as string | null) ?? null, order.email).catch(() => null);
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      ...(customer
        ? { customer, saved_payment_method_options: { payment_method_save: "enabled" as const } }
        : { customer_email: order.email }),
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "cad",
            unit_amount: Math.round(Number(order.total) * 100),
            product_data: { name: `LÄYRD order #${order.orderNumber}` },
          },
        },
      ],
      metadata: { order_id: String(id), order_token: token },
      payment_intent_data: { metadata: { order_id: String(id) } },
      // Stock is held for unpaid orders for 40 minutes, so the payment page closes after 30
      expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
      success_url: `${confirmUrl}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/order-confirmation?id=${id}&token=${token}&cancelled=1`,
    });
    return Response.json({ url: session.url });
  }

  // No Stripe key yet: record a test payment (allowed only while payments_test_mode is on in the database)
  const { data: justPaid, error } = await supabasePublic.rpc("confirm_order_payment", { p_id: id, p_token: token });
  if (error) return Response.json({ error: error.message }, { status: 400 });
  const { data: paid } = await supabasePublic.rpc("get_order_by_token", { p_id: id, p_token: token });
  if (paid?.deliveryMethod === "delivery") await ensureDelivery(paid).catch(() => null);
  if (justPaid === true && paid) await sendOrderConfirmation(paid, `${origin}/track?id=${id}&token=${token}`).catch(() => null);
  return Response.json({ url: confirmUrl });
}
