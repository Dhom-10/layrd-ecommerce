import { stripe, supabaseAdmin } from "@/lib/server";

/** Called by the confirmation page after Stripe redirects back. Verifies the payment with Stripe first. */
export async function POST(request: Request) {
  const { id, token, sessionId } = await request.json().catch(() => ({}));
  if (!stripe || !supabaseAdmin) return Response.json({ error: "Payments are not configured" }, { status: 501 });
  if (!Number.isInteger(id) || typeof token !== "string" || typeof sessionId !== "string") {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const session = await stripe.checkout.sessions.retrieve(sessionId);
  const matches = session.metadata?.order_id === String(id) && session.metadata?.order_token === token;
  if (!matches || session.payment_status !== "paid") {
    return Response.json({ error: "Payment not completed" }, { status: 402 });
  }

  const { error } = await supabaseAdmin.rpc("confirm_order_payment", { p_id: id, p_token: token, p_ref: session.id });
  if (error) return Response.json({ error: error.message }, { status: 400 });
  return Response.json({ ok: true });
}
