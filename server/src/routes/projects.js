import express from 'express';
import Project from '../models/Project.js';
import { getDBStatus } from '../config/db.js';
import { defaultProjects } from '../data/seedData.js';

const router = express.Router();

router.get('/', async (_req, res) => {
  try {
    if (!getDBStatus()) {
      return res.json({ source: 'fallback', data: defaultProjects });
    }
    const projects = await Project.find().sort({ order: 1, createdAt: -1 }).lean();
    if (projects.length === 0) {
      return res.json({ source: 'fallback', data: defaultProjects });
    }
    return res.json({ source: 'mongodb', data: projects });
  } catch (err) {
    console.error('[Projects] GET error:', err);
    return res.status(500).json({ error: 'Failed to load projects' });
  }
});

router.post('/', async (req, res) => {
  try {
    if (!getDBStatus()) {
      return res.status(503).json({ error: 'Database not connected' });
    }
    const project = await Project.create(req.body);
    return res.status(201).json({ data: project });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

export default router;
