import api from './api.js';

export const authService = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
  google: (profile) => api.post('/auth/google', profile),
  me: () => api.get('/auth/me'),
};
