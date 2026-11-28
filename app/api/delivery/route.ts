import { ensureDelivery } from "@/lib/doordash";
import { supabaseAdmin, supabasePublic } from "@/lib/server";

const ORDER_STATUS: Record<string, string> = {
  picked_up: "out_for_delivery",
  enroute_to_dropoff: "out_for_delivery",
  arrived_at_dropoff: "out_for_delivery",
  delivered: "delivered",
};

/** GET /api/delivery?id=..&token=.. → live delivery status for a paid delivery order. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const id = Number(url.searchParams.get("id"));
  const token = url.searchParams.get("token") ?? "";
  if (!id || !token) return Response.json({ error: "Missing order" }, { status: 400 });

  const { data: order } = await supabasePublic.rpc("get_order_by_token", { p_id: id, p_token: token });
  if (!order) return Response.json({ error: "Order not found" }, { status: 404 });
  if (order.deliveryMethod !== "delivery") return Response.json({ error: "This is a pickup order" }, { status: 400 });
  if (order.paymentStatus === "unpaid") return Response.json({ error: "Delivery starts after payment" }, { status: 409 });

  const delivery = await ensureDelivery(order);

  // Keep the admin's order status in step with the Dasher (needs the server key)
  const next = ORDER_STATUS[delivery.status];
  if (next && next !== order.status && supabaseAdmin) {
    await supabaseAdmin.from("orders").update({ status: next }).eq("id", id);
  }

  return Response.json(delivery);
}
