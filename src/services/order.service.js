import api from './api.js';

export const orderService = {
  createOrder: (payload) => api.post('/orders', payload),
  getMyOrders: () => api.get('/orders/my'),
  getMyOrder: (orderNumber) => api.get(`/orders/my/${orderNumber}`),
  cancelOrder: (id) => api.patch(`/orders/${id}/cancel`),
};
