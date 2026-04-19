const express = require('express');
const router = express.Router();
const { getWishlist, toggleWishlist, checkWishlist } = require('../controllers/wishlist.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

router.use(verifyToken);

router.get('/', getWishlist);
router.get('/check', checkWishlist);
router.post('/toggle', toggleWishlist);

module.exports = router;