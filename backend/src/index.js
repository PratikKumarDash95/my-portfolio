import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB, getDBStatus } from './config/db.js';
import siteRouter from './routes/site.js';
import projectsRouter from './routes/projects.js';
import certificationsRouter from './routes/certifications.js';
import contactRouter from './routes/contact.js';
import coffeeRouter, { getRazorpayKeys } from './routes/coffee.js';
import authRouter, { ensureAdminFromEnv } from './routes/auth.js';
import adminRouter from './routes/admin.js';
import { isBrevoConfigured } from './services/brevo.js';
import { isCloudinaryConfigured } from './services/cloudinary.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const DEFAULT_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:5174',
  'https://pratikdash.dev',
  'https://www.pratikdash.dev',
  'https://admin.pratikdash.dev',
  'https://pratik-portfolio-admin.vercel.app',
];
const envOrigins = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);
const allowedOrigins = [...new Set([...DEFAULT_ORIGINS, ...envOrigins])];

app.use(
  cors({
    origin: (origin, callback) => {
      const clean = origin ? origin.replace(/\/+$/, '') : '';
      if (!clean || allowedOrigins.includes(clean)) return callback(null, true);
      return callback(new Error('Origin not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json({ limit: '8mb' }));

app.get('/api/health', (_req, res) => {
  const { configured: razorpayConfigured } = getRazorpayKeys();
  const dbState = getDBStatus() ? 'connected' : 'disconnected';
  res.json({
    status: 'ok',
    service: 'pratik-portfolio-api',
    database: dbState,
    services: {
      mongodb: dbState,
      brevo: isBrevoConfigured() ? 'configured' : 'not_configured',
      cloudinary: isCloudinaryConfigured() ? 'configured' : 'not_configured',
      razorpay: razorpayConfigured ? 'configured' : 'not_configured',
    },
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/site', siteRouter);
app.use('/api/projects', projectsRouter);
app.use('/api/certifications', certificationsRouter);
app.use('/api/contact', contactRouter);
app.use('/api/coffee', coffeeRouter);
app.use('/api/auth', authRouter);
app.use('/api/admin', adminRouter);

// Serve uploaded images even in production
const publicDir = path.resolve(__dirname, '../../public');
app.use('/uploads', express.static(path.join(publicDir, 'uploads')));

// Serve built React frontend in production
const clientDist = path.resolve(__dirname, '../../frontend/dist');
app.use(express.static(clientDist));
app.get('/{*splat}', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(clientDist, 'index.html'), (err) => {
    if (err) res.status(404).json({ error: 'Client build not found. Run npm run build first.' });
  });
});

await connectDB();
await ensureAdminFromEnv();

app.listen(PORT, () => {
  console.log(`[Server] Listening on http://localhost:${PORT}`);
});
