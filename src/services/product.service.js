import api from './api.js';

export const productService = {
  getProducts: (params = {}) => api.get('/products', { params }),
  getProduct: (slug) => api.get(`/products/${slug}`),
};
