import axios from 'axios';

const instructorApi = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/instructor',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

instructorApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('token') || localStorage.getItem('lms_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default instructorApi;
