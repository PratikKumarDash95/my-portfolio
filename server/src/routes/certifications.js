import express from 'express';
import Certification from '../models/Certification.js';
import { getDBStatus } from '../config/db.js';
import { defaultCertifications } from '../data/seedData.js';

const router = express.Router();

router.get('/', async (_req, res) => {
  try {
    if (!getDBStatus()) {
      return res.json({ source: 'fallback', data: defaultCertifications });
    }
    const certifications = await Certification.find().sort({ order: 1, createdAt: -1 }).lean();
    if (certifications.length === 0) {
      return res.json({ source: 'fallback', data: defaultCertifications });
    }
    return res.json({ source: 'mongodb', data: certifications });
  } catch (err) {
    console.error('[Certifications] GET error:', err);
    return res.status(500).json({ error: 'Failed to load certifications' });
  }
});

export default router;
