import express from 'express';
import crypto from 'crypto';
import Support from '../models/Support.js';
import SiteConfig from '../models/SiteConfig.js';
import { getDBStatus } from '../config/db.js';
import { defaultSiteConfig } from '../data/seedData.js';
import { sendCoffeeReceipt } from '../services/brevo.js';

const router = express.Router();

export function getRazorpayKeys() {
  const keyId = (process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  const configured =
    Boolean(keyId) &&
    Boolean(keySecret) &&
    !keyId.includes('your_key_id') &&
    !keySecret.includes('your_razorpay_key_secret');
  return { keyId, keySecret, configured };
}

router.get('/config', (_req, res) => {
  const { keyId, configured } = getRazorpayKeys();
  res.json({
    configured,
    keyId: configured ? keyId : '',
    currency: 'INR',
  });
});

router.post('/create-order', async (req, res) => {
  try {
    const { keyId, keySecret, configured } = getRazorpayKeys();
    if (!configured) {
      return res.status(503).json({
        error:
          'Razorpay is not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to server/.env.',
      });
    }

    // Authoritative pricing from backend SiteConfig (never trust client-computed totals)
    const siteCfg = getDBStatus()
      ? (await SiteConfig.findOne({ key: 'main' }).lean()) || defaultSiteConfig
      : defaultSiteConfig;
    const coffeeCfg = siteCfg?.coffee || defaultSiteConfig.coffee;
    if (coffeeCfg.enabled === false) {
      return res.status(403).json({ error: 'Buy Me a Coffee is currently disabled.' });
    }

    const serverUnitPrice = Math.max(10, Number(coffeeCfg.unitPrice) || 101);
    const isCustom = Boolean(req.body?.isCustom);
    let coffees = Math.max(1, Math.min(100, Math.round(Number(req.body?.coffees) || 1)));
    let amountInr;

    if (isCustom) {
      const rawCustom = Number(req.body?.customAmount ?? req.body?.amount);
      if (!Number.isFinite(rawCustom) || rawCustom < 10 || rawCustom > 50000) {
        return res.status(400).json({ error: 'Custom amount must be between ₹10 and ₹50,000.' });
      }
      amountInr = Math.round(rawCustom);
      coffees = Math.max(1, Math.floor(amountInr / serverUnitPrice));
    } else {
      amountInr = coffees * serverUnitPrice;
      if (amountInr < 10 || amountInr > 50000) {
        return res.status(400).json({ error: 'Order amount must be between ₹10 and ₹50,000.' });
      }
    }

    const name = String(req.body?.name || '').trim().slice(0, 100) || 'Anonymous Supporter';
    const email = String(req.body?.email || '').trim().toLowerCase().slice(0, 160);
    const note = String(req.body?.note || '').trim().slice(0, 500);
    const amountPaise = amountInr * 100;
    const receipt = `coffee_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const authHeader = `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`;

    const rpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: authHeader,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt,
        notes: { name, coffees: String(coffees), note: note.slice(0, 200) },
      }),
    });

    const rpData = await rpRes.json().catch(() => ({}));
    if (!rpRes.ok || !rpData.id) {
      console.error('[Razorpay] Order error:', rpData);
      return res.status(502).json({
        error: rpData?.error?.description || 'Failed to create Razorpay order.',
      });
    }

    if (getDBStatus()) {
      await Support.create({
        name,
        email,
        note,
        coffees,
        amount: amountInr,
        currency: 'INR',
        razorpayOrderId: rpData.id,
        status: 'created',
      });
    }

    return res.status(201).json({
      orderId: rpData.id,
      amount: rpData.amount,
      currency: rpData.currency,
      keyId,
    });
  } catch (err) {
    console.error('[Coffee] create-order error:', err);
    return res.status(500).json({ error: 'Unable to initialize payment right now.' });
  }
});

router.post('/verify', async (req, res) => {
  try {
    const { keySecret, configured } = getRazorpayKeys();
    if (!configured) {
      return res.status(503).json({ error: 'Razorpay is not configured on the server.' });
    }

    const orderId = String(req.body?.razorpay_order_id || '').trim();
    const paymentId = String(req.body?.razorpay_payment_id || '').trim();
    const signature = String(req.body?.razorpay_signature || '').trim();

    if (!orderId || !paymentId || !signature) {
      return res.status(400).json({ error: 'Missing Razorpay verification fields.' });
    }

    const expectedHex = crypto
      .createHmac('sha256', keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    const sigBuf = Buffer.from(signature, 'utf8');
    const expBuf = Buffer.from(expectedHex, 'utf8');
    const valid = sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);

    if (!valid) {
      if (getDBStatus()) {
        await Support.findOneAndUpdate(
          { razorpayOrderId: orderId },
          { $set: { status: 'failed' } }
        );
      }
      return res.status(400).json({ verified: false, error: 'Payment signature verification failed.' });
    }

    let supportDoc = null;
    if (getDBStatus()) {
      supportDoc = await Support.findOneAndUpdate(
        { razorpayOrderId: orderId },
        { $set: { razorpayPaymentId: paymentId, status: 'paid' } },
        { new: true }
      ).lean();
    }

    if (supportDoc?.email) {
      sendCoffeeReceipt({
        name: supportDoc.name,
        email: supportDoc.email,
        amount: supportDoc.amount,
        coffees: supportDoc.coffees,
        paymentId,
        orderId,
        note: supportDoc.note,
      }).catch((err) => console.error('[Brevo] Coffee receipt error:', err.message));
    }

    return res.json({
      verified: true,
      orderId,
      paymentId,
      message: 'Thank you for the coffee! Payment verified.',
    });
  } catch (err) {
    console.error('[Coffee] verify error:', err);
    return res.status(500).json({ error: 'Payment verification error.' });
  }
});

export default router;
