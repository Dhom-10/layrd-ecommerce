import "server-only";

/** Order confirmation e-mails through Resend (https://resend.com). Skipped quietly when RESEND_API_KEY is not set. */

interface EmailOrder {
  id: number;
  orderNumber: string;
  customerName: string;
  email: string;
  deliveryMethod: string;
  address?: string | null;
  city?: string | null;
  subtotal: number | string;
  discount: number | string;
  shipping: number | string;
  tax: number | string;
  total: number | string;
  items: { name: string; size?: string | null; quantity: number; lineTotal: number | string }[];
}

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const money = (n: number | string) => `$${Number(n).toFixed(2)}`;

export function orderEmailHtml(order: EmailOrder, trackUrl: string) {
  const rows = order.items
    .map(
      (i) => `<tr><td style="padding:6px 0">${esc(i.name)}${i.size ? ` (${esc(i.size)})` : ""} × ${i.quantity}</td>
      <td style="padding:6px 0;text-align:right">${money(i.lineTotal)}</td></tr>`
    )
    .join("");
  const line = (label: string, v: number | string, neg = false) =>
    Number(v) ? `<tr><td style="padding:4px 0;color:#555">${label}</td><td style="text-align:right;color:#555">${neg ? "−" : ""}${money(v)}</td></tr>` : "";
  return `<!doctype html><html><body style="margin:0;background:#f5efe6;font-family:Georgia,serif;color:#1d1d1d">
  <div style="max-width:560px;margin:0 auto;padding:32px 24px">
    <h1 style="font-family:Arial,sans-serif;letter-spacing:6px;font-size:26px;margin:0 0 24px">LÄYRD</h1>
    <p style="font-size:18px">Thank you, ${esc(order.customerName.split(" ")[0])}!</p>
    <p>Your order <b>#${esc(order.orderNumber)}</b> is confirmed and we're layering it fresh.
    ${order.deliveryMethod === "delivery" ? `It will be delivered to ${esc(order.address)}${order.city ? `, ${esc(order.city)}` : ""}.` : "We'll let you know when it's ready for pickup."}</p>
    <table style="width:100%;border-collapse:collapse;border-top:1px solid #ccc;border-bottom:1px solid #ccc;margin:20px 0">${rows}</table>
    <table style="width:100%;border-collapse:collapse">
      ${line("Subtotal", order.subtotal)}${line("Discount", order.discount, true)}${line("Delivery", order.shipping)}${line("Tax", order.tax)}
      <tr><td style="padding:8px 0;font-weight:bold">Total</td><td style="text-align:right;font-weight:bold">${money(order.total)}</td></tr>
    </table>
    <p style="margin:28px 0"><a href="${esc(trackUrl)}" style="background:#5a3a22;color:#fff;padding:12px 24px;text-decoration:none;font-family:Arial,sans-serif;font-size:14px">Track your order</a></p>
    <p style="font-size:12px;color:#777">Questions? Just reply to this e-mail.<br>LÄYRD · Calgary, AB</p>
  </div></body></html>`;
}

export async function sendOrderConfirmation(order: EmailOrder, trackUrl: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { skipped: true };
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || "LÄYRD <onboarding@resend.dev>",
      to: [order.email],
      reply_to: process.env.EMAIL_REPLY_TO || undefined,
      subject: `Your LÄYRD order #${order.orderNumber} is confirmed`,
      html: orderEmailHtml(order, trackUrl),
    }),
  });
  if (!res.ok) console.error("Order e-mail failed:", res.status, await res.text().catch(() => ""));
  return { sent: res.ok };
}
