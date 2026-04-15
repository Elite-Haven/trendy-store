const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
const APP_URL = import.meta.env.VITE_APP_URL || 'http://localhost:8000';

const getApiUrl = (path) => `${API_BASE_URL}${path}`;

const processImagePath = (path) => {
  if (!path) return '';
  return path;
};

const getStorageUrl = (path) => {
  if (!path) return '';
  if (typeof path === 'object') path = path[0];
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  if (path.startsWith('/storage/')) return `${APP_URL}${path}`;
  if (path.startsWith('storage/')) return `${APP_URL}/${path}`;
  if (path.startsWith('products/')) return `${APP_URL}/storage/${path}`;
  if (path.includes('/')) return `${APP_URL}/storage/${path}`;
  return `${APP_URL}/storage/products/${path}`;
};

const getImageSrc = (img) => {
  if (!img) return '/placeholder.png';
  const path = Array.isArray(img) ? img[0] : img;
  if (!path || path === 'null' || path === 'undefined') return '/placeholder.png';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  if (path.startsWith('/storage/')) return `${APP_URL}${path}`;
  if (path.startsWith('storage/')) return `${APP_URL}/${path}`;
  if (path.startsWith('products/')) return `${APP_URL}/storage/${path}`;
  if (!path.includes('/')) return `${APP_URL}/storage/products/${path}`;
  return `${APP_URL}/storage/${path}`;
};

export { API_BASE_URL, APP_URL, getApiUrl, getStorageUrl, getImageSrc };
export default APP_URL;