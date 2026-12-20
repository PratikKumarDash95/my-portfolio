import express from 'express';
import Message from '../models/Message.js';
import { getDBStatus } from '../config/db.js';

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

    if (!getDBStatus()) {
      return res.status(503).json({
        stored: false,
        error: 'Database is currently unavailable. Please try again shortly.',
      });
    }

    const doc = await Message.create({
      name: cleanName,
      email: cleanEmail,
      subject: cleanSubject,
      message: cleanMessage,
    });

    return res.status(201).json({
      stored: true,
      id: doc._id,
      message: 'Thanks for reaching out! Your message has been saved.',
    });
  } catch (err) {
    console.error('[Contact] POST error:', err);
    return res.status(500).json({ error: 'Unable to send message right now.' });
  }
});

export default router;
