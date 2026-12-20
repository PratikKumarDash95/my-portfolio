import express from 'express';
import Message from '../models/Message.js';
import { getDBStatus } from '../config/db.js';
import { isBrevoConfigured, sendContactNotification } from '../services/brevo.js';

const router = express.Router();
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/', async (req, res) => {
  try {
    const { name = '', email = '', subject = 'Project Inquiry', message = '' } = req.body || {};
    const cleanName = String(name).trim();
    const cleanEmail = String(email).trim().toLowerCase();
    const cleanSubject = String(subject).trim() || 'Project Inquiry';
    const cleanMessage = String(message).trim();

    if (cleanName.length < 2) {
      return res.status(400).json({ error: 'Please enter your name.' });
    }
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (cleanMessage.length < 10) {
      return res.status(400).json({ error: 'Please include a short message (at least 10 characters).' });
    }

    let docId = null;
    const dbConnected = getDBStatus();
    if (dbConnected) {
      const doc = await Message.create({
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        message: cleanMessage,
      });
      docId = doc._id;
    }

    let emailSent = false;
    if (isBrevoConfigured()) {
      try {
        const emailRes = await sendContactNotification({
          name: cleanName,
          email: cleanEmail,
          subject: cleanSubject,
          message: cleanMessage,
        });
        emailSent = Boolean(emailRes.sent);
      } catch (mailErr) {
        console.error('[Brevo] Contact notification failed:', mailErr.message);
      }
    }

    if (!dbConnected && !emailSent) {
      return res.status(202).json({
        stored: false,
        emailSent: false,
        message: 'Message received! Configure MONGODB_URI or BREVO_API_KEY in backend/.env to persist & email inquiries.',
      });
    }

    return res.status(201).json({
      stored: dbConnected,
      emailSent,
      id: docId,
      message: emailSent
        ? 'Thanks for reaching out! Your message was sent via email and saved.'
        : 'Thanks for reaching out! Your message has been saved.',
    });
  } catch (err) {
    console.error('[Contact] POST error:', err);
    return res.status(500).json({ error: 'Unable to send message right now.' });
  }
});

export default router;
