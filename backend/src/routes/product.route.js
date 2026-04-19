const express = require('express');
const router = express.Router();
const {
  getCategories,
  getProducts,
  getProductById,
} = require('../controllers/product.controller');

router.get('/categories', getCategories);
router.get('/', getProducts);
router.get('/:id', getProductById);

module.exports = router;