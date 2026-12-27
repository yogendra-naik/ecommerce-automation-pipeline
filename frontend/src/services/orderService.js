import api from './api';

export const orderService = {
  async create(payload) {
    const { data } = await api.post('/orders', payload);
    return data.data.order;
  },

  async listMyOrders() {
    const { data } = await api.get('/orders');
    return data.data.orders;
  },

  async getById(id) {
    const { data } = await api.get(`/orders/${id}`);
    return data.data.order;
  },

  async cancel(id) {
    const { data } = await api.patch(`/orders/${id}/cancel`);
    return data.data.order;
  },
};
