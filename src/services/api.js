import axios from 'axios';
import { applyStoredToken } from './authHeader';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const UNAUTHORIZED_EVENT = 'novamarket:unauthorized';

const AUTH_ENDPOINTS = ['/auth/login', '/auth/register'];

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

api.interceptors.request.use(
  (config) => applyStoredToken(config, localStorage.getItem('novamarket_token')),
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isCredentialCheck = AUTH_ENDPOINTS.some((endpoint) => url.includes(endpoint));

    if (status === 401 && !isCredentialCheck) {
      localStorage.removeItem('novamarket_token');
      localStorage.removeItem('novamarket_user');
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT));
      }
    }

    return Promise.reject(error);
  }
);

export { API_BASE_URL };
export default api;
