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

export async function sendContactNotification({ name, email, subject, message }) {
  const receiverEmail = (
    process.env.CONTACT_RECEIVER_EMAIL ||
    process.env.ADMIN_EMAIL ||
    process.env.BREVO_SENDER_EMAIL ||
    ''
  ).trim();

  if (!receiverEmail) return { sent: false, reason: 'no_receiver' };

  return sendBrevoEmail({
    to: [{ email: receiverEmail, name: process.env.ADMIN_NAME || 'Pratik Kumar Dash' }],
    replyTo: { email, name },
    subject: `[Portfolio] ${subject || 'New Inquiry'} — ${name}`,
    htmlContent: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#0b0b0e;color:#ffffff;border-radius:12px;border:1px solid #222;">
        <h2 style="margin:0 0 12px;color:#dc142c;">New Portfolio Message</h2>
        <p style="margin:0 0 6px;color:#d4d4d8;"><strong>From:</strong> ${escapeHtml(name)} (${escapeHtml(email)})</p>
        <p style="margin:0 0 16px;color:#d4d4d8;"><strong>Subject:</strong> ${escapeHtml(subject)}</p>
        <div style="padding:16px;background:#050505;border-radius:8px;border:1px solid #262626;color:#f4f4f5;white-space:pre-wrap;">${escapeHtml(message)}</div>
      </div>
    `,
  });
}

export async function sendCoffeeReceipt({ name, email, amount, coffees, paymentId, note }) {
  if (!isBrevoConfigured() || !email) return { sent: false };

  return sendBrevoEmail({
    to: [{ email, name: name || 'Supporter' }],
    subject: `Thank you for the coffee! (₹${amount})`,
    htmlContent: `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#0b0b0e;color:#ffffff;border-radius:12px;border:1px solid #222;">
        <h2 style="margin:0 0 10px;color:#dc142c;">Thank You for Supporting My Work!</h2>
        <p style="color:#d4d4d8;">Hi ${escapeHtml(name || 'there')},</p>
        <p style="color:#d4d4d8;">Your support of <strong>₹${escapeHtml(amount)}</strong> (${escapeHtml(coffees)} coffee${Number(coffees) > 1 ? 's' : ''}) has been verified via Razorpay.</p>
        ${note ? `<p style="color:#a1a1aa;font-style:italic;">"${escapeHtml(note)}"</p>` : ''}
        <p style="margin-top:16px;font-size:12px;color:#71717a;">Payment ID: ${escapeHtml(paymentId)}</p>
      </div>
    `,
  });
}
