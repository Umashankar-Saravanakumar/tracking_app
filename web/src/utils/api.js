import axios from 'axios';

export const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  timeout: 10000,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API functions
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (name, email, password) => api.post('/auth/register', { name, email, password }),
  getCurrentUser: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

export const activitiesAPI = {
  getActivities: (params) => api.get('/activities', { params }),
  getActivity: (uuid) => api.get(`/activities/${uuid}`),
  createActivity: (data) => api.post('/activities', data),
  updateActivity: (uuid, data) => api.put(`/activities/${uuid}`, data),
  stopActivity: (uuid, data) => api.put(`/activities/${uuid}/stop`, data),
  deleteActivity: (uuid) => api.delete(`/activities/${uuid}`),
  getCurrentActivity: () => api.get('/activities/active/current'),
};

export const categoriesAPI = {
  getCategories: () => api.get('/categories'),
  getCategory: (uuid) => api.get(`/categories/${uuid}`),
  createCategory: (data) => api.post('/categories', data),
  updateCategory: (uuid, data) => api.put(`/categories/${uuid}`, data),
  deleteCategory: (uuid) => api.delete(`/categories/${uuid}`),
  getCategoryStats: (uuid) => api.get(`/categories/${uuid}/stats`),
};

export const analyticsAPI = {
  getDashboard: () => api.get('/analytics/dashboard'),
  getTimeSeries: (params) => api.get('/analytics/timeseries', { params }),
  getCategoryBreakdown: (params) => api.get('/analytics/categories', { params }),
  getInsights: () => api.get('/analytics/insights'),
  exportData: (params) => api.get('/analytics/export', { params }),
};
