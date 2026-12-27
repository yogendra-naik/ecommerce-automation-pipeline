import api from './api';

export const productService = {
  async list(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(
        ([, value]) => value !== '' && value !== undefined && value !== null
      )
    );
    const { data } = await api.get('/products', { params: cleanParams });
    return data.data;
  },

  async getById(id) {
    const { data } = await api.get(`/products/${id}`);
    return data.data.product;
  },

  async create(payload) {
    const { data } = await api.post('/products', payload);
    return data.data.product;
  },

  async update(id, payload) {
    const { data } = await api.put(`/products/${id}`, payload);
    return data.data.product;
  },

  async remove(id) {
    const { data } = await api.delete(`/products/${id}`);
    return data;
  },
};
