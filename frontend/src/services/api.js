import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://localhost:3000',
});

api.interceptors.request.use(
  (config) => {
    
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (erro) => {
    return Promise.reject(erro);
  }
);

export const authService = {
  async login(email, senha) {
    const resposta = await api.post('/login', { email, password: senha });
    return resposta.data;
  },
  async cadastrar(nome, email, senha) {
    const resposta = await api.post('/usuarios', { name: nome, email, password: senha });
    return resposta.data;
  }
};