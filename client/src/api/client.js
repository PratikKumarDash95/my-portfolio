import { fallbackProjects, fallbackCertifications } from '../data/fallback.js';

const API_BASE = import.meta.env.VITE_API_URL || '';

export async function fetchProjects() {
  try {
    const res = await fetch(`${API_BASE}/api/projects`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = await res.json();
    return {
      data: Array.isArray(payload.data) && payload.data.length ? payload.data : fallbackProjects,
      source: payload.source || 'fallback',
    };
  } catch {
    return { data: fallbackProjects, source: 'offline' };
  }
}

export async function fetchCertifications() {
  try {
    const res = await fetch(`${API_BASE}/api/certifications`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = await res.json();
    return {
      data:
        Array.isArray(payload.data) && payload.data.length
          ? payload.data
          : fallbackCertifications,
      source: payload.source || 'fallback',
    };
  } catch {
    return { data: fallbackCertifications, source: 'offline' };
  }
}

export async function submitContact(formData) {
  const res = await fetch(`${API_BASE}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.error || 'Failed to send message. Please try again.');
  }
  return payload;
}
