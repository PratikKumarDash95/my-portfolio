import express from 'express';
import SiteConfig from '../models/SiteConfig.js';
import Project from '../models/Project.js';
import Certification from '../models/Certification.js';
import { getDBStatus } from '../config/db.js';
import {
  defaultSiteConfig,
  defaultProjects,
  defaultCertifications,
} from '../data/seedData.js';

const router = express.Router();

router.get('/', async (_req, res) => {
  try {
    if (!getDBStatus()) {
      return res.json({
        source: 'fallback',
        config: defaultSiteConfig,
        projects: defaultProjects,
        certifications: defaultCertifications,
      });
    }

    const [configDoc, projects, certifications] = await Promise.all([
      SiteConfig.findOne({ key: 'main' }).lean(),
      Project.find().sort({ order: 1, createdAt: -1 }).lean(),
      Certification.find().sort({ order: 1, createdAt: -1 }).lean(),
    ]);

    return res.json({
      source: 'mongodb',
      config: configDoc || defaultSiteConfig,
      projects: projects.length ? projects : defaultProjects,
      certifications: certifications.length ? certifications : defaultCertifications,
    });
  } catch (err) {
    console.error('[Site] GET error:', err);
    return res.status(500).json({ error: 'Failed to load site data.' });
  }
});

export default router;
