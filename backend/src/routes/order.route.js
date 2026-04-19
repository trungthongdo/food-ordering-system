const express = require('express');
const router = express.Router();
const { createOrder, getMyOrders, getOrderDetail } = require('../controllers/order.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

router.use(verifyToken);

router.post('/', createOrder);
router.get('/', getMyOrders);
router.get('/:id', getOrderDetail);

module.exports = router;