const express = require('express');
const router = express.Router();
const {
  getAddresses, createAddress, updateAddress,
  deleteAddress, setDefaultAddress,
} = require('../controllers/address.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

router.use(verifyToken);

router.get('/', getAddresses);
router.post('/', createAddress);
router.put('/:id', updateAddress);
router.delete('/:id', deleteAddress);
router.put('/:id/default', setDefaultAddress);

module.exports = router;