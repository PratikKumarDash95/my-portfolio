import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { connectDB, getDBStatus } from '../config/db.js';
import SiteConfig from '../models/SiteConfig.js';
import Certification from '../models/Certification.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.resolve(__dirname, '../../../public');

const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);
const VIDEO_EXT = new Set(['.mp4', '.webm', '.mov']);

function signParams(params, apiSecret) {
  const sorted = Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== '')
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&');
  return crypto.createHash('sha1').update(`${sorted}${apiSecret}`).digest('hex');
}

async function uploadFile(filePath, resourceType, cloudName, apiKey, apiSecret, folder) {
  const ext = path.extname(filePath).toLowerCase();
  const baseName = path.basename(filePath, ext).replace(/[^a-zA-Z0-9_-]/g, '-');
  const timestamp = Math.floor(Date.now() / 1000);
  const params = {
    folder,
    overwrite: 'true',
    public_id: baseName,
    timestamp,
  };
  const signature = signParams(params, apiSecret);

  const fileBytes = fs.readFileSync(filePath);
  const mime =
    resourceType === 'video'
      ? `video/${ext.slice(1)}`
      : `image/${ext === '.jpg' ? 'jpeg' : ext.slice(1)}`;
  const blob = new Blob([fileBytes], { type: mime });

  const form = new FormData();
  form.append('file', blob, path.basename(filePath));
  form.append('api_key', apiKey);
  form.append('timestamp', String(timestamp));
  form.append('folder', folder);
  form.append('public_id', baseName);
  form.append('overwrite', 'true');
  form.append('signature', signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`, {
    method: 'POST',
    body: form,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.secure_url) {
    throw new Error(data?.error?.message || `Failed to upload ${path.basename(filePath)}`);
  }
  return data.secure_url;
}

async function main() {
  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();
  const folder = (process.env.CLOUDINARY_FOLDER || 'pratik-portfolio').trim();

  if (!cloudName || !apiKey || !apiSecret || cloudName.includes('your_cloud')) {
    console.error('Error: Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in backend/.env first.');
    process.exit(1);
  }

  const entries = fs.readdirSync(PUBLIC_DIR, { withFileTypes: true }).filter((e) => e.isFile());
  const mapping = {};

  for (const entry of entries) {
    const ext = path.extname(entry.name).toLowerCase();
    const resourceType = IMAGE_EXT.has(ext) ? 'image' : VIDEO_EXT.has(ext) ? 'video' : null;
    if (!resourceType) continue;

    const fullPath = path.join(PUBLIC_DIR, entry.name);
    process.stdout.write(`Uploading /${entry.name} (${resourceType})... `);
    const url = await uploadFile(fullPath, resourceType, cloudName, apiKey, apiSecret, folder);
    mapping[`/${entry.name}`] = url;
    console.log('OK');
  }

  const manifestPath = path.join(PUBLIC_DIR, 'cloudinary-map.json');
  fs.writeFileSync(manifestPath, JSON.stringify(mapping, null, 2));
  console.log(`\nSaved URL map -> ${manifestPath}`);

  // Update MongoDB SiteConfig & Certifications if connected
  await connectDB();
  if (getDBStatus()) {
    const cfg = await SiteConfig.findOne({ key: 'main' });
    if (cfg) {
      if (mapping[cfg.hero?.bgImage]) cfg.hero.bgImage = mapping[cfg.hero.bgImage];
      if (mapping[cfg.hero?.portraitImage]) cfg.hero.portraitImage = mapping[cfg.hero.portraitImage];
      if (mapping[cfg.about?.universityLogo]) cfg.about.universityLogo = mapping[cfg.about.universityLogo];
      await cfg.save();
    }

    const certs = await Certification.find();
    for (const c of certs) {
      if (mapping[c.image]) {
        c.image = mapping[c.image];
        await c.save();
      }
    }
    console.log('Updated SiteConfig and Certifications in MongoDB with Cloudinary URLs.');
  } else {
    console.log('MongoDB offline — skipped DB update (you can still use cloudinary-map.json).');
  }

  process.exit(0);
}

main().catch((err) => {
  console.error('\nMigration failed:', err.message);
  process.exit(1);
});
