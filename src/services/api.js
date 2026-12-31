import axios from 'axios';

export const TOKEN_KEY = 'upnexa_token';
export const USER_KEY = 'upnexa_user';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = String(error.response?.data?.message || '');
    const url = error.config?.url || '';
    const isCredentialCall = url.includes('/auth/login') || url.includes('/auth/register');

    if (status === 401 && !isCredentialCall) {
      window.dispatchEvent(new CustomEvent('upnexa:unauthorized'));
    }

    if (status === 403 && /suspended/i.test(message) && localStorage.getItem(TOKEN_KEY)) {
      window.dispatchEvent(new CustomEvent('upnexa:unauthorized', {
        detail: { message },
      }));
    }

    return Promise.reject(error);
  }
);

export function resolveAssetUrl(url) {
  if (!url) return '';
  if (/^(https?:)?\/\//i.test(url) || url.startsWith('data:') || url.startsWith('blob:')) {
    return url;
  }

  const base = import.meta.env.VITE_API_URL || '/api';
  if (/^https?:\/\//i.test(base)) {
    try {
      return new URL(url, base).href;
    } catch {
      return url;
    }
  }

  return url;
}

export default api;
