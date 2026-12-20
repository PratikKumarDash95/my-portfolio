import crypto from 'crypto';
import path from 'path';

export function isCloudinaryConfigured() {
  const cloud = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
  const key = (process.env.CLOUDINARY_API_KEY || '').trim();
  const secret = (process.env.CLOUDINARY_API_SECRET || '').trim();
  return Boolean(
    cloud &&
      key &&
      secret &&
      !cloud.includes('your_cloud') &&
      !key.includes('your_api')
  );
}

function signParams(params, apiSecret) {
  const sorted = Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== '')
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&');
  return crypto.createHash('sha1').update(`${sorted}${apiSecret}`).digest('hex');
}

export async function uploadImageToCloudinary({ dataUrl, filename = 'asset' }) {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET.trim();
  const folder = (process.env.CLOUDINARY_FOLDER || 'pratik-portfolio').trim();

  const timestamp = Math.floor(Date.now() / 1000);
  const safeBase =
    path
      .basename(filename, path.extname(filename))
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 48) || 'asset';
  const publicId = `${safeBase}-${timestamp}`;

  const signature = signParams({ folder, public_id: publicId, timestamp }, apiSecret);

  const form = new URLSearchParams();
  form.set('file', dataUrl);
  form.set('api_key', apiKey);
  form.set('timestamp', String(timestamp));
  form.set('folder', folder);
  form.set('public_id', publicId);
  form.set('signature', signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: 'POST',
    body: form,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.secure_url) {
    throw new Error(data?.error?.message || 'Cloudinary upload failed.');
  }

  return {
    name: data.original_filename || publicId,
    url: data.secure_url,
    publicId: data.public_id,
    size: data.bytes || 0,
    storage: 'cloudinary',
  };
}

export async function listCloudinaryAssets() {
  if (!isCloudinaryConfigured()) return [];

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET.trim();
  const folder = (process.env.CLOUDINARY_FOLDER || 'pratik-portfolio').trim();

  const auth = Buffer.from(`${apiKey}:${apiSecret}`).toString('base64');
  const url = `https://api.cloudinary.com/v1_1/${cloudName}/resources/image/upload?prefix=${encodeURIComponent(
    folder
  )}&max_results=50`;

  const res = await fetch(url, {
    headers: { Authorization: `Basic ${auth}` },
  });

  if (!res.ok) return [];
  const data = await res.json().catch(() => ({}));
  return (data.resources || []).map((r) => ({
    name: r.public_id.split('/').pop(),
    url: r.secure_url,
    publicId: r.public_id,
    size: r.bytes || 0,
    storage: 'cloudinary',
  }));
}

export async function deleteCloudinaryAsset(publicId) {
  if (!isCloudinaryConfigured()) {
    throw new Error('Cloudinary is not configured.');
  }
  const cleanId = String(publicId || '').trim();
  if (!cleanId) {
    throw new Error('publicId is required.');
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET.trim();

  const timestamp = Math.floor(Date.now() / 1000);
  const signature = signParams(
    { invalidate: 'true', public_id: cleanId, timestamp },
    apiSecret
  );

  const form = new URLSearchParams();
  form.set('public_id', cleanId);
  form.set('timestamp', String(timestamp));
  form.set('api_key', apiKey);
  form.set('invalidate', 'true');
  form.set('signature', signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, {
    method: 'POST',
    body: form,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || (data.result !== 'ok' && data.result !== 'not found')) {
    throw new Error(data?.error?.message || 'Failed to delete image from Cloudinary.');
  }

  return { deleted: true, publicId: cleanId, result: data.result };
}
