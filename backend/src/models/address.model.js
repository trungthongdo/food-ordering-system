const pool = require('../config/db');

const AddressModel = {
  getByUser: async (user_id) => {
    const [rows] = await pool.query(
      'SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC',
      [user_id]
    );
    return rows;
  },

  create: async ({ user_id, label, street, district, city }) => {
    const [existing] = await pool.query(
      'SELECT id FROM addresses WHERE user_id = ?',
      [user_id]
    );
    // Nếu chưa có địa chỉ nào thì tự động đặt làm mặc định
    const is_default = existing.length === 0 ? 1 : 0;

    const [result] = await pool.query(
      `INSERT INTO addresses (user_id, label, street, district, city, is_default)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [user_id, label || 'Nhà', street, district, city || 'Hà Nội', is_default]
    );
    return result.insertId;
  },

  update: async (id, user_id, { label, street, district, city }) => {
    await pool.query(
      `UPDATE addresses SET label=?, street=?, district=?, city=?
       WHERE id=? AND user_id=?`,
      [label, street, district, city, id, user_id]
    );
  },

  delete: async (id, user_id) => {
    const [rows] = await pool.query(
      'SELECT is_default FROM addresses WHERE id = ? AND user_id = ?',
      [id, user_id]
    );
    if (!rows[0]) return null;

    await pool.query(
      'DELETE FROM addresses WHERE id = ? AND user_id = ?',
      [id, user_id]
    );

    // Nếu xóa địa chỉ mặc định thì tự động set địa chỉ mới nhất làm mặc định
    if (rows[0].is_default) {
      await pool.query(
        `UPDATE addresses SET is_default = 1
         WHERE user_id = ? ORDER BY created_at DESC LIMIT 1`,
        [user_id]
      );
    }
  },

  setDefault: async (id, user_id) => {
    // Bỏ mặc định tất cả địa chỉ cũ
    await pool.query(
      'UPDATE addresses SET is_default = 0 WHERE user_id = ?',
      [user_id]
    );
    // Set mặc định cho địa chỉ được chọn
    await pool.query(
      'UPDATE addresses SET is_default = 1 WHERE id = ? AND user_id = ?',
      [id, user_id]
    );
  },

  findById: async (id, user_id) => {
    const [rows] = await pool.query(
      'SELECT * FROM addresses WHERE id = ? AND user_id = ?',
      [id, user_id]
    );
    return rows[0];
  },
};

module.exports = AddressModel;