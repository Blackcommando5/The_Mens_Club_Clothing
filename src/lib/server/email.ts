const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.themensclubclothing.shop";

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function wrapMonochromeLayout(title: string, bodyHtml: string): string {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#f5f5f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#000000;">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e5e5e5;">
      <tr>
        <td style="padding:20px 24px;border-bottom:1px solid #e5e5e5;text-align:center;background:#ffffff;">
          <img src="${SITE_URL}/images/logo-square.png" alt="The Men's Club" width="84" height="84" style="display:block;margin:0 auto 6px;" />
          <div style="font-family:monospace;font-size:12px;font-weight:700;letter-spacing:0.12em;color:#000000;">THE_MENS_CLUB</div>
        </td>
      </tr>
      <tr>
        <td style="padding:28px 24px;">
          <h1 style="margin:0 0 12px;font-size:22px;letter-spacing:-0.01em;">${escapeHtml(title)}</h1>
          ${bodyHtml}
        </td>
      </tr>
      <tr>
        <td style="padding:16px 24px;border-top:1px solid #e5e5e5;font-family:monospace;font-size:11px;color:#737373;">
          THE_MENS_CLUB India &bull; <a href="${SITE_URL}/track" style="color:#000000;">Track Order</a> &bull; <a href="${SITE_URL}/support" style="color:#000000;">Support</a>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export async function sendTransactionalEmail(params: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ sent: boolean; skipped?: boolean; id?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !params.to) {
    return { sent: false, skipped: true };
  }

  const from = process.env.EMAIL_FROM || "THE_MENS_CLUB <concierge@themensclub.in>";
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: params.subject,
        html: params.html,
      }),
    });
    if (!res.ok) return { sent: false };
    const data = (await res.json()) as { id?: string };
    return { sent: true, id: data.id };
  } catch {
    return { sent: false };
  }
}

export async function sendOrderConfirmedEmail(params: {
  to: string;
  customerName: string;
  orderNumber: string;
  totalInr: number;
  itemsSummary: string;
  paymentMethod: string;
}) {
  const html = wrapMonochromeLayout(
    `Order Confirmed — #${params.orderNumber}`,
    `<p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#404040;">
      Hi ${escapeHtml(params.customerName)}, we&apos;ve received your order and our Mumbai/Bengaluru fulfillment team is preparing your drop.
    </p>
    <div style="border:1px solid #e5e5e5;background:#fafafa;padding:14px 16px;font-family:monospace;font-size:12px;">
      <div><strong>ORDER:</strong> #${escapeHtml(params.orderNumber)}</div>
      <div style="margin-top:6px;"><strong>ITEMS:</strong> ${escapeHtml(params.itemsSummary)}</div>
      <div style="margin-top:6px;"><strong>PAYMENT:</strong> ${escapeHtml(params.paymentMethod)}</div>
      <div style="margin-top:8px;font-size:14px;"><strong>TOTAL:</strong> &#8377;${params.totalInr.toLocaleString("en-IN")}</div>
    </div>
    <p style="margin:20px 0 0;">
      <a href="${SITE_URL}/track" style="display:inline-block;background:#000000;color:#ffffff;padding:12px 22px;font-family:monospace;font-size:12px;font-weight:700;text-decoration:none;">TRACK ORDER</a>
    </p>`
  );

  return sendTransactionalEmail({
    to: params.to,
    subject: `Order Confirmed #${params.orderNumber} — THE_MENS_CLUB`,
    html,
  });
}

export async function sendOrderDispatchedEmail(params: {
  to: string;
  customerName: string;
  orderNumber: string;
  courier: string;
  awb: string;
}) {
  const html = wrapMonochromeLayout(
    `Your Order Is On The Way — #${params.orderNumber}`,
    `<p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#404040;">
      Hi ${escapeHtml(params.customerName)}, your parcel has been dispatched via <strong>${escapeHtml(params.courier)}</strong>.
    </p>
    <div style="border:1px solid #000000;background:#fafafa;padding:14px 16px;font-family:monospace;font-size:12px;">
      <div><strong>COURIER:</strong> ${escapeHtml(params.courier)}</div>
      <div style="margin-top:6px;"><strong>AWB / TRACKING:</strong> ${escapeHtml(params.awb)}</div>
    </div>
    <p style="margin:20px 0 0;">
      <a href="${SITE_URL}/track" style="display:inline-block;background:#000000;color:#ffffff;padding:12px 22px;font-family:monospace;font-size:12px;font-weight:700;text-decoration:none;">TRACK SHIPMENT</a>
    </p>`
  );

  return sendTransactionalEmail({
    to: params.to,
    subject: `Dispatched #${params.orderNumber} (${params.courier}) — THE_MENS_CLUB`,
    html,
  });
}

export async function sendRefundProcessedEmail(params: {
  to: string;
  orderNumber: string;
  amountInr: number;
  razorpayRefundId?: string | null;
}) {
  const refLine = params.razorpayRefundId
    ? `<div style="margin-top:6px;"><strong>REFUND ID:</strong> ${escapeHtml(params.razorpayRefundId)}</div>`
    : "";
  const html = wrapMonochromeLayout(
    `Refund Processed — #${params.orderNumber}`,
    `<p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#404040;">
      Your refund has been initiated and should reflect in your original payment source within 5&ndash;7 business days.
    </p>
    <div style="border:1px solid #e5e5e5;background:#fafafa;padding:14px 16px;font-family:monospace;font-size:12px;">
      <div><strong>ORDER:</strong> #${escapeHtml(params.orderNumber)}</div>
      <div style="margin-top:6px;"><strong>AMOUNT:</strong> &#8377;${params.amountInr.toLocaleString("en-IN")}</div>
      ${refLine}
    </div>`
  );

  return sendTransactionalEmail({
    to: params.to,
    subject: `Refund Initiated #${params.orderNumber} — THE_MENS_CLUB`,
    html,
  });
}

export async function sendRestockAlertEmail(params: {
  to: string;
  productName: string;
  productSlug: string;
  size: string;
}) {
  const html = wrapMonochromeLayout(
    `Back In Stock — ${params.productName}`,
    `<p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#404040;">
      Good news &mdash; size <strong>${escapeHtml(params.size)}</strong> of <strong>${escapeHtml(params.productName)}</strong> is back in stock now. Units are limited.
    </p>
    <p style="margin:20px 0 0;">
      <a href="${SITE_URL}/product/${encodeURIComponent(params.productSlug)}" style="display:inline-block;background:#000000;color:#ffffff;padding:12px 22px;font-family:monospace;font-size:12px;font-weight:700;text-decoration:none;">SHOP NOW</a>
    </p>`
  );

  return sendTransactionalEmail({
    to: params.to,
    subject: `Back in Stock: ${params.productName} (${params.size}) — THE_MENS_CLUB`,
    html,
  });
}
