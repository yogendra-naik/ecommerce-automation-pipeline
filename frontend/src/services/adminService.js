import api from './api';

export const adminService = {
  async getDashboard() {
    const { data } = await api.get('/admin/dashboard');
    return data.data.metrics;
  },

  async getUsers() {
    const { data } = await api.get('/admin/users');
    return data.data.users;
  },

  async getProducts(params = {}) {
    const { data } = await api.get('/admin/products', { params });
    return data.data;
  },

  async getOrders() {
    const { data } = await api.get('/admin/orders');
    return data.data.orders;
  },

  async updateOrderStatus(orderId, orderStatus) {
    const { data } = await api.patch(`/admin/orders/${orderId}/status`, {
      orderStatus,
    });
    return data.data.order;
  },
};
