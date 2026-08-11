import axios from 'axios';
import { useAuthStore } from '../hooks/useAuth';

const api = axios.create();

// Request interceptor to add auth token
api.interceptors.request.use(
  config => {
    const token = useAuthStore.getState().token;
    if (token && config.headers) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  error => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response && error.response.status === 401) {
      // Unauthorized, logout
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

export default api;
