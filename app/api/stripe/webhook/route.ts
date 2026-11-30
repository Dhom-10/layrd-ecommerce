import type Stripe from "stripe";
import { finalizePaidSession } from "@/lib/orders";
import { stripe } from "@/lib/server";

/**
 * Stripe webhook: confirms the order even if the customer closes the tab after paying.
 * Stripe Dashboard → Developers → Webhooks → add endpoint https://<your-site>/api/stripe/webhook
 * with the events checkout.session.completed and checkout.session.async_payment_succeeded,
 * then put the signing secret (whsec_...) in STRIPE_WEBHOOK_SECRET.
 */
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) return Response.json({ error: "Webhook not configured" }, { status: 501 });

  const signature = request.headers.get("stripe-signature");
  if (!signature) return Response.json({ error: "Missing signature" }, { status: 400 });

  let event: Stripe.Event;
  try {
    // The raw body is needed to check the signature
    event = stripe.webhooks.constructEvent(await request.text(), signature, secret);
  } catch {
    return Response.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.metadata?.order_id) {
      const origin = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin;
      try {
        await finalizePaidSession(session, origin);
      } catch (e) {
        // 500 makes Stripe retry later
        return Response.json({ error: (e as Error).message }, { status: 500 });
      }
    }
  }
  return Response.json({ received: true });
}
