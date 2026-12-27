import api from './api';

export const cartService = {
  async getCart() {
    const { data } = await api.get('/cart');
    return data.data.cart;
  },

  async addItem(productId, quantity = 1) {
    const { data } = await api.post('/cart/items', { productId, quantity });
    return data.data.cart;
  },

  async updateItem(itemId, quantity) {
    const { data } = await api.put(`/cart/items/${itemId}`, { quantity });
    return data.data.cart;
  },

  async removeItem(itemId) {
    const { data } = await api.delete(`/cart/items/${itemId}`);
    return data.data.cart;
  },

  async clearCart() {
    const { data } = await api.delete('/cart');
    return data.data.cart;
  },
};
