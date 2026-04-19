import api from './axios';

const wishlistService = {
  getWishlist: () => api.get('/wishlist'),
  toggle: (product_id) => api.post('/wishlist/toggle', { product_id }),
  checkAll: () => api.get('/wishlist/check'),
};

export default wishlistService;