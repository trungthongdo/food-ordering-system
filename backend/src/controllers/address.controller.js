const AddressModel = require('../models/address.model');

const getAddresses = async (req, res) => {
  try {
    const addresses = await AddressModel.getByUser(req.user.id);
    res.json({ addresses });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

const createAddress = async (req, res) => {
  try {
    const { label, street, district, city } = req.body;

    if (!street || !district) {
      return res.status(400).json({ message: 'Vui lòng nhập địa chỉ và quận/huyện' });
    }

    const id = await AddressModel.create({
      user_id: req.user.id,
      label, street, district, city,
    });

    const address = await AddressModel.findById(id, req.user.id);
    res.status(201).json({ message: 'Thêm địa chỉ thành công', address });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

const updateAddress = async (req, res) => {
  try {
    const { label, street, district, city } = req.body;

    if (!street || !district) {
      return res.status(400).json({ message: 'Vui lòng nhập đầy đủ thông tin' });
    }

    const existing = await AddressModel.findById(req.params.id, req.user.id);
    if (!existing) {
      return res.status(404).json({ message: 'Không tìm thấy địa chỉ' });
    }

    await AddressModel.update(req.params.id, req.user.id, { label, street, district, city });
    const address = await AddressModel.findById(req.params.id, req.user.id);
    res.json({ message: 'Cập nhật địa chỉ thành công', address });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

const deleteAddress = async (req, res) => {
  try {
    const result = await AddressModel.delete(req.params.id, req.user.id);
    if (result === null) {
      return res.status(404).json({ message: 'Không tìm thấy địa chỉ' });
    }
    res.json({ message: 'Xóa địa chỉ thành công' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

const setDefaultAddress = async (req, res) => {
  try {
    const existing = await AddressModel.findById(req.params.id, req.user.id);
    if (!existing) {
      return res.status(404).json({ message: 'Không tìm thấy địa chỉ' });
    }

    await AddressModel.setDefault(req.params.id, req.user.id);
    res.json({ message: 'Đã đặt làm địa chỉ mặc định' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

module.exports = { getAddresses, createAddress, updateAddress, deleteAddress, setDefaultAddress };