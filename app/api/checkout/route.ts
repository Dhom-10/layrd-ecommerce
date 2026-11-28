import { sendOrderConfirmation } from "@/lib/email";
import { ensureDelivery } from "@/lib/doordash";
import { getOrder, stripe, supabasePublic } from "@/lib/server";

/**
 * Starts payment for an order that was already created by place_order.
 * - With STRIPE_SECRET_KEY set: returns a Stripe Checkout URL (test cards work in test mode).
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

  const origin = request.headers.get("origin") ?? new URL(request.url).origin;
  const confirmUrl = `${origin}/order-confirmation?id=${id}&token=${token}`;

  if (stripe) {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: order.email,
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
