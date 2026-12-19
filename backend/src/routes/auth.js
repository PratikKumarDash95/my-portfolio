import express from 'express';
import AdminUser from '../models/AdminUser.js';
import { getDBStatus } from '../config/db.js';
import {
  hashPassword,
  verifyPassword,
  signToken,
  requireAdmin,
} from '../utils/auth.js';

const router = express.Router();

export async function ensureAdminFromEnv() {
  if (!getDBStatus()) return;
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  const name = (process.env.ADMIN_NAME || 'Pratik Kumar Dash').trim();
  if (!email || !password) return;

  const existing = await AdminUser.findOne({ email });
  if (!existing) {
    await AdminUser.create({
      name,
      email,
      passwordHash: hashPassword(password),
      role: 'admin',
    });
    console.log(`[Auth] Seeded admin account: ${email}`);
  }
}

router.post('/login', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.trim().length < 16) {
      return res.status(503).json({
        error: 'Server auth is not configured. Set JWT_SECRET (16+ chars) in server/.env.',
      });
    }

    let adminUser = null;

    if (getDBStatus()) {
      const dbUser = await AdminUser.findOne({ email }).lean();
      if (dbUser && verifyPassword(password, dbUser.passwordHash)) {
        adminUser = {
          id: String(dbUser._id),
          name: dbUser.name,
          email: dbUser.email,
          role: dbUser.role || 'admin',
        };
      }
    }

    // Fallback check against server/.env credentials when DB hasn't been seeded yet
    const envEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const envPassword = process.env.ADMIN_PASSWORD || '';
    if (!adminUser && envEmail && envPassword && email === envEmail && password === envPassword) {
      adminUser = {
        id: 'env-admin',
        name: (process.env.ADMIN_NAME || 'Pratik Kumar Dash').trim(),
        email: envEmail,
        role: 'admin',
      };
    }

    if (!adminUser) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signToken(adminUser);
    return res.json({ token, user: adminUser });
  } catch (err) {
    console.error('[Auth] Login error:', err);
    return res.status(500).json({ error: 'Unable to sign in right now.' });
  }
});

router.get('/me', requireAdmin, (req, res) => {
  return res.json({
    user: {
      id: req.admin.id,
      name: req.admin.name,
      email: req.admin.email,
      role: req.admin.role,
    },
  });
});

export default router;
