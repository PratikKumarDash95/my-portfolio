export function isBrevoConfigured() {
  const key = (process.env.BREVO_API_KEY || '').trim();
  const sender = (process.env.BREVO_SENDER_EMAIL || '').trim();
  return Boolean(key && sender && !key.includes('your_brevo'));
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function sendBrevoEmail({ to, replyTo, subject, htmlContent }) {
  if (!isBrevoConfigured()) {
    return { sent: false, reason: 'not_configured' };
  }

  const apiKey = process.env.BREVO_API_KEY.trim();
  const senderEmail = process.env.BREVO_SENDER_EMAIL.trim();
  const senderName = (process.env.BREVO_SENDER_NAME || 'Pratik Kumar Dash').trim();

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to,
      ...(replyTo ? { replyTo } : {}),
      subject,
      htmlContent,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Brevo API error (${res.status})`);
  }

  return { sent: true, messageId: data.messageId || '' };
}

export async function sendAdminEmail({ toEmail, toName = '', subject, message }) {
  if (!isBrevoConfigured()) {
    throw new Error('Brevo is not configured on the server.');
  }

  const senderEmail = process.env.BREVO_SENDER_EMAIL.trim();
  const senderName = (process.env.BREVO_SENDER_NAME || 'Pratik Kumar Dash').trim();

  return sendBrevoEmail({
    to: [{ email: toEmail, ...(toName ? { name: toName } : {}) }],
    replyTo: { email: senderEmail, name: senderName },
    subject,
    htmlContent: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#0b0b0e;color:#ffffff;border-radius:12px;border:1px solid #222;">
        <div style="padding-bottom:14px;border-bottom:1px solid #222;margin-bottom:18px;">
          <h2 style="margin:0;color:#dc142c;font-size:18px;">${escapeHtml(senderName)}</h2>
          <p style="margin:4px 0 0;font-size:12px;color:#a1a1aa;">pratikdash.dev</p>
        </div>
        <div style="color:#f4f4f5;font-size:14px;line-height:1.65;white-space:pre-wrap;">${escapeHtml(message)}</div>
        <p style="margin:24px 0 0;font-size:12px;color:#71717a;">Best regards,<br/>${escapeHtml(senderName)}</p>
      </div>
    `,
  });
}

export async function sendCoffeeReceipt({ name, email, amount, coffees, paymentId, orderId, note }) {
  if (!isBrevoConfigured() || !email) return { sent: false };

  const senderName = (process.env.BREVO_SENDER_NAME || 'Pratik Kumar Dash').trim();
  const invoiceDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const invoiceNo = `INV-${String(paymentId || orderId || Date.now()).slice(-8).toUpperCase()}`;

  return sendBrevoEmail({
    to: [{ email, name: name || 'Supporter' }],
    subject: `Thank you for your ₹${amount} coffee! · Invoice ${invoiceNo}`,
    htmlContent: `
      <div style="font-family:Arial,sans-serif;max-width:580px;margin:0 auto;padding:28px;background:#0b0b0e;color:#ffffff;border-radius:14px;border:1px solid #27272a;">
        <h2 style="margin:0 0 8px;color:#dc142c;font-size:22px;">Thank You for the Coffee!</h2>
        <p style="margin:0 0 18px;color:#d4d4d8;font-size:14px;line-height:1.6;">
          Hi ${escapeHtml(name || 'there')},<br/>
          Thank you so much for sending <strong>₹${escapeHtml(amount)}</strong> (${escapeHtml(coffees)} coffee${Number(coffees) > 1 ? 's' : ''})! Your support means a lot and helps fuel more open builds.
        </p>

        <div style="background:#050505;border:1px solid #27272a;border-radius:10px;padding:18px;margin-bottom:18px;">
          <div style="font-size:11px;font-weight:bold;letter-spacing:1.2px;text-transform:uppercase;color:#dc142c;margin-bottom:12px;">
            Payment Invoice
          </div>
          <table style="width:100%;border-collapse:collapse;font-size:13px;color:#e4e4e7;">
            <tr>
              <td style="padding:6px 0;color:#a1a1aa;">Invoice No.</td>
              <td style="padding:6px 0;text-align:right;font-family:monospace;">${escapeHtml(invoiceNo)}</td>
            </tr>
            <tr>
              <td style="padding:6px 0;color:#a1a1aa;">Date</td>
              <td style="padding:6px 0;text-align:right;">${escapeHtml(invoiceDate)}</td>
            </tr>
            <tr>
              <td style="padding:6px 0;color:#a1a1aa;">Supporter</td>
              <td style="padding:6px 0;text-align:right;">${escapeHtml(name || 'Supporter')}</td>
            </tr>
            <tr>
              <td style="padding:6px 0;color:#a1a1aa;">Email</td>
              <td style="padding:6px 0;text-align:right;">${escapeHtml(email)}</td>
            </tr>
            <tr>
              <td style="padding:6px 0;color:#a1a1aa;">Item</td>
              <td style="padding:6px 0;text-align:right;">Buy Me a Coffee × ${escapeHtml(coffees)}</td>
            </tr>
            <tr>
              <td style="padding:6px 0;color:#a1a1aa;">Payment ID</td>
              <td style="padding:6px 0;text-align:right;font-family:monospace;font-size:12px;">${escapeHtml(paymentId)}</td>
            </tr>
            ${
              orderId
                ? `<tr>
                    <td style="padding:6px 0;color:#a1a1aa;">Order ID</td>
                    <td style="padding:6px 0;text-align:right;font-family:monospace;font-size:12px;">${escapeHtml(orderId)}</td>
                  </tr>`
                : ''
            }
            <tr>
              <td style="padding:10px 0 4px;border-top:1px solid #27272a;font-weight:bold;color:#ffffff;">Total Paid</td>
              <td style="padding:10px 0 4px;border-top:1px solid #27272a;text-align:right;font-weight:bold;font-size:16px;color:#34d399;">₹${escapeHtml(amount)} INR</td>
            </tr>
          </table>
        </div>

        ${
          note
            ? `<p style="margin:0 0 16px;padding:12px;background:#121216;border-left:3px solid #dc142c;color:#d4d4d8;font-size:13px;font-style:italic;">"${escapeHtml(note)}"</p>`
            : ''
        }

        <p style="margin:0;font-size:12px;color:#71717a;">
          With gratitude,<br/>
          <strong style="color:#d4d4d8;">${escapeHtml(senderName)}</strong> · pratikdash.dev
        </p>
      </div>
    `,
  });
}
