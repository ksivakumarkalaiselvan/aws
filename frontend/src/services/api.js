import axios from 'axios';

// When served by FastAPI (production/single-URL mode), use relative /api
// When running Vite dev server, proxy /api → http://localhost:8000/api
const api = axios.create({
  baseURL: '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
