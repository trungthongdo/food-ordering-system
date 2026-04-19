const bcrypt = require('bcryptjs');
const UserModel = require('../models/user.model');

const updateProfile = async (req, res) => {
  try {
   const { full_name, phone, birthday } = req.body;

    if (!full_name) {
      return res.status(400).json({ message: 'Họ tên không được để trống' });
    }

     const user = await UserModel.updateProfile(req.user.id, { 
      full_name, 
      phone, 
      birthday 
    });
    res.json({ message: 'Cập nhật thành công', user });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

const changePassword = async (req, res) => {
  try {
    const { old_password, new_password } = req.body;

    if (!old_password || !new_password) {
      return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin' });
    }
    if (new_password.length < 6) {
      return res.status(400).json({ message: 'Mật khẩu mới phải có ít nhất 6 ký tự' });
    }

    const user = await UserModel.findByEmail(
      (await UserModel.findById(req.user.id)).email
    );

    const isMatch = await bcrypt.compare(old_password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Mật khẩu cũ không đúng' });
    }

    const newHash = await bcrypt.hash(new_password, 10);
    await UserModel.changePassword(req.user.id, newHash);

    res.json({ message: 'Đổi mật khẩu thành công' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

module.exports = { updateProfile, changePassword };