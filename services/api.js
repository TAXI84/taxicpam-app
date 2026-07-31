import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Backend déployé sur Render
const BASE_URL = 'https://taxi-app.onrender.com';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour token JWT si présent
api.interceptors.request.use(async (config) => {
  try {
    const token = await AsyncStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (e) {}
  return config;
});

// ===== COURSES =====
export const createCourse = (data) => api.post('/courses', data);
export const verifyCourse = (id) => api.post(`/courses/${id}/verify`);
export const generateInvoice = (id) => api.post(`/courses/${id}/generate-invoice`);
export const listCourses = (params = {}) => api.get('/courses', { params });
export const getCourse = (id) => api.get(`/courses/${id}`);

// ===== ALERTES =====
export const listAlerts = () => api.get('/alerts');
export const refreshAlerts = () => api.post('/alerts/refresh');

// ===== HEALTH =====
export const healthCheck = () => api.get('/health');

export default api;
