import axios from 'axios';

const adminApi = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/admin',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

adminApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('token') || localStorage.getItem('lms_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const getAdminStats = async () => {
  const res = await adminApi.get('/stats');
  return res.data;
};

export const getAllUsers = async (page = 1, search = '') => {
  const params = new URLSearchParams({ page: String(page), limit: '20' });
  if (search) params.append('search', search);
  const res = await adminApi.get(`/users?${params.toString()}`);
  return res.data;
};

export const banUser = async (userId, banned) => {
  const res = await adminApi.patch(`/users/${userId}/ban`, { banned });
  return res.data;
};

export const getAllCourses = async (page = 1) => {
  const res = await adminApi.get(`/courses?page=${page}&limit=20`);
  return res.data;
};

export const approveCourse = async (courseId, isPublished) => {
  const res = await adminApi.patch(`/courses/${courseId}/approve`, { isPublished });
  return res.data;
};

export const getSystemHealth = async () => {
  const res = await adminApi.get('/health');
  return res.data;
};

export const getRecentLogs = async (limit = 50) => {
  const res = await adminApi.get(`/logs?limit=${limit}`);
  return res.data;
};
