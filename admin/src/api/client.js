import {
  fallbackSiteConfig,
  fallbackProjects,
  fallbackCertifications,
} from '../data/fallback.js';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const TOKEN_KEY = 'portfolio_admin_token';

export function resolveAssetUrl(url) {
  if (!url) return '';
  if (/^https?:\/\//i.test(url) || url.startsWith('data:')) return url;
  if (url.startsWith('/uploads/') && API_BASE) return `${API_BASE}${url}`;
  return url;
}

export function getAdminToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setAdminToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function apiRequest(path, options = {}, requiresAuth = false) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (requiresAuth) {
    const token = getAdminToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(payload.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return payload;
}

// Public API
export async function fetchSiteData() {
  try {
    const payload = await apiRequest('/api/site');
    return {
      source: payload.source || 'fallback',
      config: { ...fallbackSiteConfig, ...(payload.config || {}) },
      projects:
        Array.isArray(payload.projects) && payload.projects.length
          ? payload.projects
          : fallbackProjects,
      certifications:
        Array.isArray(payload.certifications) && payload.certifications.length
          ? payload.certifications
          : fallbackCertifications,
    };
  } catch {
    return {
      source: 'offline',
      config: fallbackSiteConfig,
      projects: fallbackProjects,
      certifications: fallbackCertifications,
    };
  }
}

export async function submitContact(formData) {
  return apiRequest('/api/contact', {
    method: 'POST',
    body: JSON.stringify(formData),
  });
}

// Coffee / Razorpay API
export async function fetchCoffeeConfig() {
  return apiRequest('/api/coffee/config');
}

export async function createCoffeeOrder(payload) {
  return apiRequest('/api/coffee/create-order', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function verifyCoffeePayment(payload) {
  return apiRequest('/api/coffee/verify', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// Auth API
export async function loginAdmin(email, password) {
  const payload = await apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setAdminToken(payload.token);
  return payload;
}

export async function fetchCurrentAdmin() {
  return apiRequest('/api/auth/me', {}, true);
}

// Admin API
export const adminApi = {
  getOverview: () => apiRequest('/api/admin/overview', {}, true),
  getSite: () => apiRequest('/api/admin/site', {}, true),
  saveSite: (config) =>
    apiRequest('/api/admin/site', { method: 'PUT', body: JSON.stringify(config) }, true),

  listProjects: () => apiRequest('/api/admin/projects', {}, true),
  createProject: (project) =>
    apiRequest('/api/admin/projects', { method: 'POST', body: JSON.stringify(project) }, true),
  updateProject: (id, project) =>
    apiRequest(`/api/admin/projects/${id}`, { method: 'PUT', body: JSON.stringify(project) }, true),
  deleteProject: (id) =>
    apiRequest(`/api/admin/projects/${id}`, { method: 'DELETE' }, true),

  listCertifications: () => apiRequest('/api/admin/certifications', {}, true),
  createCertification: (cert) =>
    apiRequest('/api/admin/certifications', { method: 'POST', body: JSON.stringify(cert) }, true),
  updateCertification: (id, cert) =>
    apiRequest(`/api/admin/certifications/${id}`, { method: 'PUT', body: JSON.stringify(cert) }, true),
  deleteCertification: (id) =>
    apiRequest(`/api/admin/certifications/${id}`, { method: 'DELETE' }, true),

  listMessages: () => apiRequest('/api/admin/messages', {}, true),
  deleteMessage: (id) =>
    apiRequest(`/api/admin/messages/${id}`, { method: 'DELETE' }, true),
  sendEmail: (payload) =>
    apiRequest('/api/admin/send-email', { method: 'POST', body: JSON.stringify(payload) }, true),

  listSupports: () => apiRequest('/api/admin/supports', {}, true),
  deleteSupport: (id) =>
    apiRequest(`/api/admin/supports/${id}`, { method: 'DELETE' }, true),

  listAssets: () => apiRequest('/api/admin/assets', {}, true),
  uploadAsset: (filename, dataUrl) =>
    apiRequest(
      '/api/admin/upload',
      { method: 'POST', body: JSON.stringify({ filename, dataUrl }) },
      true
    ),
  deleteAsset: (publicId) =>
    apiRequest(
      '/api/admin/assets',
      { method: 'DELETE', body: JSON.stringify({ publicId }) },
      true
    ),
};
