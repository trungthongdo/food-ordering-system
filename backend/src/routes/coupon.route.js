const express = require('express');
const router = express.Router();
const {
  getAvailableCoupons, collectCoupon, getMyCoupons, validateCoupon,
  adminGetCoupons, adminCreateCoupon, adminUpdateCoupon, adminDeleteCoupon,
} = require('../controllers/coupon.controller');
const { verifyToken, isAdmin } = require('../middlewares/auth.middleware');

// User routes
router.get('/',          verifyToken, getAvailableCoupons);  // danh sách phiếu có thể nhận
router.get('/my',        verifyToken, getMyCoupons);          // phiếu đã nhận
router.post('/collect',  verifyToken, collectCoupon);         // nhận phiếu
router.post('/validate', verifyToken, validateCoupon);        // validate khi checkout

// Admin routes
router.get('/admin/list',   verifyToken, isAdmin, adminGetCoupons);
router.post('/admin',       verifyToken, isAdmin, adminCreateCoupon);
router.put('/admin/:id',    verifyToken, isAdmin, adminUpdateCoupon);
router.delete('/admin/:id', verifyToken, isAdmin, adminDeleteCoupon);

module.exports = router;