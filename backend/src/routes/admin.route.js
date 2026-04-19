const express = require('express');
const router = express.Router();
const {
  createProduct, updateProduct, deleteProduct,
  getAllOrders, getOrderDetail, updateOrderStatus,
  updateStock, getStats,
} = require('../controllers/admin.controller');
const ProductModel = require('../models/product.model');
const { verifyToken, isAdmin } = require('../middlewares/auth.middleware');

router.use(verifyToken, isAdmin);

// Thực đơn (admin) — kể cả sản phẩm đã ẩn
router.get('/products/all', async (req, res) => {
  try {
    const products = await ProductModel.getAllAdmin();
    res.json({ products });
  } catch (e) { res.status(500).json({ message: 'Lỗi server', error: e.message }); }
});

router.post('/products',          createProduct);
router.put('/products/:id',       updateProduct);
router.delete('/products/:id',    deleteProduct);
router.put('/products/:id/stock', updateStock);

// Đơn hàng
router.get('/orders',             getAllOrders);
router.get('/orders/:id',         getOrderDetail);
router.put('/orders/:id/status',  updateOrderStatus);

// Thống kê
router.get('/stats',              getStats);

module.exports = router;