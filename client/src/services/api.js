import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api';

export const API_ORIGIN = baseURL.startsWith('http')
  ? baseURL.replace(/\/api\/?$/, '')
  : '';

export const getUploadUrl = (filePath) => {
  if (!filePath) return '';
  if (filePath.startsWith('http')) return filePath;
  return `${API_ORIGIN}${filePath}`;
};

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: attach JWT token if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('jurislink_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle session expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // If unauthorized, clear token and state if necessary
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
        localStorage.removeItem('jurislink_token');
        localStorage.removeItem('jurislink_user');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
