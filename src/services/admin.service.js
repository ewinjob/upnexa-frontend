import api from './api.js';

export const adminService = {
  getDashboard: () => api.get('/admin/dashboard'),
  getProducts: (params = {}) => api.get('/admin/products', { params }),
  updateProductStatus: (id, payload) => api.patch(`/admin/products/${id}/status`, payload),
  getSellers: () => api.get('/admin/sellers'),
  updateSellerStatus: (id, status) => api.patch(`/admin/sellers/${id}/status`, { status }),
  getOrders: (params = {}) => api.get('/admin/orders', { params }),
  updateOrderStatus: (id, orderStatus) => api.patch(`/admin/orders/${id}/status`, { orderStatus }),
};
