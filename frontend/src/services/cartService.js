import api from './axios';

const cartService = {
  getCart: () => api.get('/cart'),
  addToCart: (product_id, quantity = 1) => api.post('/cart/add', { product_id, quantity }),
  updateItem: (product_id, quantity) => api.put('/cart/update', { product_id, quantity }),
  removeItem: (product_id) => api.delete(`/cart/remove/${product_id}`),
};

export default cartService;