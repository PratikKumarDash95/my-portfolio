import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import SiteConfig from '../models/SiteConfig.js';
import Project from '../models/Project.js';
import Certification from '../models/Certification.js';
import Message from '../models/Message.js';
import Support from '../models/Support.js';
import { getDBStatus } from '../config/db.js';
import { requireAdmin } from '../utils/auth.js';
import { defaultSiteConfig } from '../data/seedData.js';
import { isBrevoConfigured } from '../services/brevo.js';
import {
  isCloudinaryConfigured,
  uploadImageToCloudinary,
  listCloudinaryAssets,
} from '../services/cloudinary.js';
import { getRazorpayKeys } from './coffee.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.resolve(__dirname, '../../../public');
const UPLOAD_DIR = path.join(PUBLIC_DIR, 'uploads');

const ALLOWED_IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg']);
const MIME_TO_EXT = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

const router = express.Router();

// Protect every admin route
router.use(requireAdmin);

function ensureDB(res) {
  if (!getDBStatus()) {
    res.status(503).json({
      error: 'MongoDB is not connected. Set MONGODB_URI in server/.env to save changes.',
    });
    return false;
  }
  return true;
}

// Dashboard summary
router.get('/overview', async (_req, res) => {
  try {
    const { configured: razorpayConfigured } = getRazorpayKeys();
    const services = {
      mongodb: getDBStatus() ? 'connected' : 'disconnected',
      brevo: isBrevoConfigured() ? 'configured' : 'not_configured',
      cloudinary: isCloudinaryConfigured() ? 'configured' : 'not_configured',
      razorpay: razorpayConfigured ? 'configured' : 'not_configured',
    };

    const cloudAssets = await listCloudinaryAssets().catch(() => []);
    const totalAssets = listPublicAssets().length + cloudAssets.length;

    if (!getDBStatus()) {
      return res.json({
        database: 'disconnected',
        services,
        counts: { projects: 0, certifications: 0, messages: 0, supports: 0, totalRaised: 0, assets: totalAssets },
      });
    }
    const [projects, certifications, messages, paidSupports] = await Promise.all([
      Project.countDocuments(),
      Certification.countDocuments(),
      Message.countDocuments(),
      Support.find({ status: 'paid' }).select('amount').lean(),
    ]);
    const totalRaised = paidSupports.reduce((sum, s) => sum + (Number(s.amount) || 0), 0);
    return res.json({
      database: 'connected',
      services,
      counts: {
        projects,
        certifications,
        messages,
        supports: paidSupports.length,
        totalRaised,
        assets: totalAssets,
      },
    });
  } catch (err) {
    console.error('[Admin] overview error:', err);
    return res.status(500).json({ error: 'Failed to load dashboard overview.' });
  }
});

// Site Config (every section & element)
router.get('/site', async (_req, res) => {
  try {
    if (!getDBStatus()) {
      return res.json({ source: 'fallback', data: defaultSiteConfig });
    }
    const config = await SiteConfig.findOne({ key: 'main' }).lean();
    return res.json({ source: config ? 'mongodb' : 'fallback', data: config || defaultSiteConfig });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load site configuration.' });
  }
});

router.put('/site', async (req, res) => {
  if (!ensureDB(res)) return;
  try {
    const allowed = [
      'navbar',
      'hero',
      'work',
      'about',
      'projectsSection',
      'certificationsSection',
      'contact',
      'footer',
      'coffee',
    ];
    const update = { key: 'main' };
    for (const field of allowed) {
      if (req.body && req.body[field] !== undefined) {
        update[field] = req.body[field];
      }
    }
    const updated = await SiteConfig.findOneAndUpdate(
      { key: 'main' },
      { $set: update },
      { new: true, upsert: true, runValidators: true }
    ).lean();
    return res.json({ message: 'Site configuration saved.', data: updated });
  } catch (err) {
    console.error('[Admin] site PUT error:', err);
    return res.status(400).json({ error: err.message || 'Failed to save configuration.' });
  }
});

// Projects CRUD
router.get('/projects', async (_req, res) => {
  if (!ensureDB(res)) return;
  try {
    const items = await Project.find().sort({ order: 1, createdAt: -1 }).lean();
    return res.json({ data: items });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load projects.' });
  }
});

router.post('/projects', async (req, res) => {
  if (!ensureDB(res)) return;
  try {
    const created = await Project.create(req.body);
    return res.status(201).json({ message: 'Project created.', data: created });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Failed to create project.' });
  }
});

router.put('/projects/:id', async (req, res) => {
  if (!ensureDB(res)) return;
  try {
    const updated = await Project.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).lean();
    if (!updated) return res.status(404).json({ error: 'Project not found.' });
    return res.json({ message: 'Project updated.', data: updated });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Failed to update project.' });
  }
});

router.delete('/projects/:id', async (req, res) => {
  if (!ensureDB(res)) return;
  try {
    const deleted = await Project.findByIdAndDelete(req.params.id).lean();
    if (!deleted) return res.status(404).json({ error: 'Project not found.' });
    return res.json({ message: 'Project deleted.' });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Failed to delete project.' });
  }
});

// Certifications CRUD
router.get('/certifications', async (_req, res) => {
  if (!ensureDB(res)) return;
  try {
    const items = await Certification.find().sort({ order: 1, createdAt: -1 }).lean();
    return res.json({ data: items });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load certifications.' });
  }
});

router.post('/certifications', async (req, res) => {
  if (!ensureDB(res)) return;
  try {
    const created = await Certification.create(req.body);
    return res.status(201).json({ message: 'Certification added.', data: created });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Failed to add certification.' });
  }
});

router.put('/certifications/:id', async (req, res) => {
  if (!ensureDB(res)) return;
  try {
    const updated = await Certification.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).lean();
    if (!updated) return res.status(404).json({ error: 'Certification not found.' });
    return res.json({ message: 'Certification updated.', data: updated });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Failed to update certification.' });
  }
});

router.delete('/certifications/:id', async (req, res) => {
  if (!ensureDB(res)) return;
  try {
    const deleted = await Certification.findByIdAndDelete(req.params.id).lean();
    if (!deleted) return res.status(404).json({ error: 'Certification not found.' });
    return res.json({ message: 'Certification deleted.' });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Failed to delete certification.' });
  }
});

// Inbox Messages
router.get('/messages', async (_req, res) => {
  if (!ensureDB(res)) return;
  try {
    const items = await Message.find().sort({ createdAt: -1 }).lean();
    return res.json({ data: items });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load messages.' });
  }
});

router.delete('/messages/:id', async (req, res) => {
  if (!ensureDB(res)) return;
  try {
    const deleted = await Message.findByIdAndDelete(req.params.id).lean();
    if (!deleted) return res.status(404).json({ error: 'Message not found.' });
    return res.json({ message: 'Message deleted.' });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Failed to delete message.' });
  }
});

// Coffee / Razorpay Supporters
router.get('/supports', async (_req, res) => {
  if (!ensureDB(res)) return;
  try {
    const items = await Support.find().sort({ createdAt: -1 }).lean();
    return res.json({ data: items });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load supporters.' });
  }
});

router.delete('/supports/:id', async (req, res) => {
  if (!ensureDB(res)) return;
  try {
    const deleted = await Support.findByIdAndDelete(req.params.id).lean();
    if (!deleted) return res.status(404).json({ error: 'Support record not found.' });
    return res.json({ message: 'Record deleted.' });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Failed to delete record.' });
  }
});

// Media library (public/ & public/uploads/)
function listPublicAssets() {
  const assets = [];
  const walk = (dir, urlPrefix) => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        walk(path.join(dir, entry.name), `${urlPrefix}${entry.name}/`);
        continue;
      }
      const ext = path.extname(entry.name).toLowerCase();
      if (!ALLOWED_IMAGE_EXT.has(ext)) continue;
      const fullPath = path.join(dir, entry.name);
      const stat = fs.statSync(fullPath);
      assets.push({
        name: entry.name,
        url: `${urlPrefix}${entry.name}`,
        size: stat.size,
      });
    }
  };
  walk(PUBLIC_DIR, '/');
  return assets.sort((a, b) => a.url.localeCompare(b.url));
}

router.get('/assets', async (_req, res) => {
  const [cloudAssets, localAssets] = await Promise.all([
    listCloudinaryAssets().catch(() => []),
    Promise.resolve(listPublicAssets()),
  ]);
  return res.json({ data: [...cloudAssets, ...localAssets] });
});

router.post('/upload', async (req, res) => {
  try {
    const { filename = 'image', dataUrl = '' } = req.body || {};
    const match = /^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/.exec(dataUrl);
    if (!match) {
      return res.status(400).json({ error: 'Invalid image format. Send a valid image file.' });
    }
    const mime = match[1].toLowerCase();
    const ext = MIME_TO_EXT[mime];
    if (!ext) {
      return res.status(400).json({ error: 'Only PNG, JPG, WEBP, and GIF images are supported.' });
    }
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 5 * 1024 * 1024) {
      return res.status(413).json({ error: 'Image must be 5 MB or smaller.' });
    }

    // Prefer Cloudinary permanent CDN storage when configured
    if (isCloudinaryConfigured()) {
      const asset = await uploadImageToCloudinary({ dataUrl, filename });
      return res.status(201).json({
        message: 'Uploaded to Cloudinary.',
        asset,
      });
    }

    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    const base = path
      .basename(filename, path.extname(filename))
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 48) || 'asset';
    const finalName = `${base}-${Date.now()}${ext}`;
    fs.writeFileSync(path.join(UPLOAD_DIR, finalName), buffer);

    return res.status(201).json({
      message: 'Image uploaded locally (configure Cloudinary for permanent cloud storage).',
      asset: {
        name: finalName,
        url: `/uploads/${finalName}`,
        size: buffer.length,
        storage: 'local',
      },
    });
  } catch (err) {
    console.error('[Admin] upload error:', err);
    return res.status(500).json({ error: err.message || 'Failed to save uploaded image.' });
  }
});

export default router;
