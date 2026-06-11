import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api'
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token') || sessionStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export const authService = {
  register: (name, email, password, role) => api.post('/usuarios', { name, email, password, role }),
  login: (email, password) => api.post('/login', { email, password }),
  getProducts: () => api.get('/produtos')
};

export default api;