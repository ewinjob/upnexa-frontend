import api from './api.js';

export const sellerService = {
  getDashboard: () => api.get('/seller/dashboard'),
  getProducts: () => api.get('/seller/products'),
  getProduct: (id) => api.get(`/seller/products/${id}`),
  createProduct: (formData) => api.post('/seller/products', formData),
  updateProduct: (id, formData) => api.put(`/seller/products/${id}`, formData),
  deleteProduct: (id) => api.delete(`/seller/products/${id}`),
  getOrders: () => api.get('/seller/orders'),
};
