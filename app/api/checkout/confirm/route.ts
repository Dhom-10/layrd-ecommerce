import { finalizePaidSession } from "@/lib/orders";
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

  try {
    await finalizePaidSession(session, new URL(request.url).origin);
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 400 });
  }
  return Response.json({ ok: true });
}
