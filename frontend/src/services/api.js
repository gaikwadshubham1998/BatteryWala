import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

function getOrCreateSessionToken() {
  let token = localStorage.getItem('bw_session_token');
  if (!token) {
    token = 'sess_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
    localStorage.setItem('bw_session_token', token);
  }
  return token;
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const jwt = localStorage.getItem('bw_token');
  if (jwt) {
    config.headers.Authorization = `Bearer ${jwt}`;
  }
  config.headers['X-Session-Token'] = getOrCreateSessionToken();
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const isAdminPath = window.location.pathname.startsWith('/admin');
      localStorage.removeItem('bw_token');
      localStorage.removeItem('bw_user');
      if (isAdminPath && window.location.pathname !== '/admin/login') {
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(error);
  }
);

export const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

export function normalizeImageUrl(url) {
  if (!url) return '';
  const trimmed = url.trim();
  const fileMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch) {
    return `https://drive.google.com/thumbnail?id=${fileMatch[1]}&sz=w1000`;
  }
  const idMatch = trimmed.match(/drive\.google\.com\/(?:open|uc)\?[^#]*id=([a-zA-Z0-9_-]+)/);
  if (idMatch) {
    return `https://drive.google.com/thumbnail?id=${idMatch[1]}&sz=w1000`;
  }
  return trimmed;
}

export function resolveAssetUrl(url) {
  if (!url) return '';
  const normalized = normalizeImageUrl(url);
  if (normalized.startsWith('http://') || normalized.startsWith('https://') || normalized.startsWith('/images/')) {
    return normalized;
  }
  return `${BACKEND_ORIGIN}${normalized.startsWith('/') ? '' : '/'}${normalized}`;
}

export function getFallbackImageForCategory(categorySlug) {
  if (categorySlug === 'bike-scooter-batteries') return '/images/prod-bike-battery.jpg';
  if (['inverter-batteries', 'home-ups', 'solar-batteries'].includes(categorySlug)) {
    return '/images/prod-inverter-battery.jpg';
  }
  return '/images/prod-car-battery.jpg';
}

export function getProductImageUrl(product) {
  const primary = product?.images?.find((img) => img.primary) || product?.images?.[0];
  if (primary?.imageUrl) {
    return resolveAssetUrl(primary.imageUrl);
  }
  return getFallbackImageForCategory(product?.category?.slug);
}

export default api;
