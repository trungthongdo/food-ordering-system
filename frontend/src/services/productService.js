import api from './axios';

const productService = {
  getCategories: () => api.get('/products/categories'),
  getProducts: (params) => api.get('/products', { params }),
  getProductById: (id) => api.get(`/products/${id}`),
};

export default productService;