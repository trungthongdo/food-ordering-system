const express = require('express');
const router = express.Router();
const { updateProfile, changePassword } = require('../controllers/user.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

router.use(verifyToken);

router.put('/profile', updateProfile);
router.put('/change-password', changePassword);

module.exports = router;