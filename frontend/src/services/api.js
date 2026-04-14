import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  login: async (email, password) => {
    const params = new URLSearchParams();
    params.append('username', email); // OAuth2 expects username
    params.append('password', password);
    const response = await api.post('/auth/login', params, {
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        }
    });
    return response.data;
  },
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },
  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  }
};

export const appointmentService = {
  createAppointment: async (data) => {
    const response = await api.post('/appointments/', data);
    return response.data;
  },
  getMyAppointments: async () => {
    const response = await api.get('/appointments/me');
    return response.data;
  },
  getAllAppointments: async () => {
    const response = await api.get('/appointments/');
    return response.data;
  },
  updateStatus: async (id, status) => {
    const response = await api.patch(`/appointments/${id}`, { status });
    return response.data;
  }
};

export const aiService = {
  summarize: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/ai/summarize', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  generateDietPlan: async (data) => {
    const response = await api.post('/ai/nutrition/generate', data);
    return response.data;
  },
};

export default api;
