import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: Number(process.env.SMTP_PORT || 587),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const FROM = process.env.SMTP_FROM || "Bachpan Bites <noreply@bachpanbites.in>";

interface OrderEmailData {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  items: Array<{ productName: string; qty: number; lineTotalPaise: number; emoji?: string | null }>;
  subtotalPaise: number;
  discountPaise: number;
  shippingPaise: number;
  totalPaise: number;
  trackingId?: string | null;
  trackingCarrier?: string | null;
  trackingLink?: string | null;
}

function paiseToRupees(p: number) {
  return `₹${(p / 100).toFixed(2)}`;
}

export async function sendOrderConfirmation(data: OrderEmailData) {
  if (!process.env.SMTP_USER) return; // skip if not configured

  const itemsHtml = data.items
    .map(
      (i) =>
        `<tr><td style="padding:8px;border-bottom:1px solid #eee">${i.emoji || "🍬"} ${i.productName}</td><td style="padding:8px;border-bottom:1px solid #eee;text-align:center">${i.qty}</td><td style="padding:8px;border-bottom:1px solid #eee;text-align:right">${paiseToRupees(i.lineTotalPaise)}</td></tr>`
    )
    .join("");

  const html = `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px">
      <h2 style="color:#f97316">🎉 Order Confirmed!</h2>
      <p>Hi ${data.customerName},</p>
      <p>Thank you for your order <strong>${data.orderNumber}</strong>! We're packing your nostalgic goodies.</p>
      <table style="width:100%;border-collapse:collapse;margin:20px 0">
        <thead><tr style="background:#fef3c7"><th style="padding:8px;text-align:left">Item</th><th style="padding:8px;text-align:center">Qty</th><th style="padding:8px;text-align:right">Total</th></tr></thead>
        <tbody>${itemsHtml}</tbody>
      </table>
      <table style="width:100%;margin:10px 0">
        <tr><td>Subtotal</td><td style="text-align:right">${paiseToRupees(data.subtotalPaise)}</td></tr>
        ${data.discountPaise > 0 ? `<tr><td>Discount</td><td style="text-align:right;color:green">-${paiseToRupees(data.discountPaise)}</td></tr>` : ""}
        <tr><td>Shipping</td><td style="text-align:right">${data.shippingPaise === 0 ? "FREE" : paiseToRupees(data.shippingPaise)}</td></tr>
        <tr><td><strong>Total</strong></td><td style="text-align:right"><strong>${paiseToRupees(data.totalPaise)}</strong></td></tr>
      </table>
      <p style="color:#666;font-size:14px">We'll send you tracking details once your order ships.</p>
      <p style="margin-top:30px;color:#999;font-size:12px">— Team Bachpan Bites 🍬</p>
    </div>
  `;

  await transporter.sendMail({
    from: FROM,
    to: data.customerEmail,
    subject: `Order Confirmed — ${data.orderNumber} | Bachpan Bites`,
    html,
  });
}

export async function sendShippingNotification(data: OrderEmailData) {
  if (!process.env.SMTP_USER) return;

  const trackingSection = data.trackingLink
    ? `<p><a href="${data.trackingLink}" style="display:inline-block;padding:12px 24px;background:#f97316;color:white;text-decoration:none;border-radius:8px;font-weight:bold">Track Your Order →</a></p>`
    : data.trackingId
    ? `<p><strong>Tracking ID:</strong> ${data.trackingId}${data.trackingCarrier ? ` (${data.trackingCarrier})` : ""}</p>`
    : "";

  const html = `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px">
      <h2 style="color:#f97316">📦 Your Order Has Shipped!</h2>
      <p>Hi ${data.customerName},</p>
      <p>Great news! Your order <strong>${data.orderNumber}</strong> is on its way.</p>
      ${trackingSection}
      <h3 style="margin-top:20px">Order Summary</h3>
      <ul style="padding-left:20px">
        ${data.items.map((i) => `<li>${i.emoji || "🍬"} ${i.productName} × ${i.qty}</li>`).join("")}
      </ul>
      <p><strong>Total:</strong> ${paiseToRupees(data.totalPaise)}</p>
      <p style="margin-top:30px;color:#999;font-size:12px">— Team Bachpan Bites 🍬</p>
    </div>
  `;

  await transporter.sendMail({
    from: FROM,
    to: data.customerEmail,
    subject: `Your Order ${data.orderNumber} Has Shipped! | Bachpan Bites`,
    html,
  });
}
