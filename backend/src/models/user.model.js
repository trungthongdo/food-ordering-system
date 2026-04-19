const pool = require('../config/db');

const UserModel = {
  findByEmail: async (email) => {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0];
  },

  create: async ({ full_name, email, password_hash, phone }) => {
    const [result] = await pool.query(
      'INSERT INTO users (full_name, email, password_hash, phone) VALUES (?, ?, ?, ?)',
      [full_name, email, password_hash, phone || null]
    );
    return result.insertId;
  },

  findById: async (id) => {
    const [rows] = await pool.query(
    'SELECT id, full_name, email, phone, role, birthday, created_at FROM users WHERE id = ?',
    [id]
  );
    return rows[0];
  },
  updateProfile: async (id, { full_name, phone, birthday }) => {
  await pool.query(
    'UPDATE users SET full_name = ?, phone = ?, birthday = ? WHERE id = ?',
    [full_name, phone, birthday || null, id]
  );
  return UserModel.findById(id);
},

  changePassword: async (id, newPasswordHash) => {
    await pool.query(
      'UPDATE users SET password_hash = ? WHERE id = ?',
      [newPasswordHash, id]
    );
  },
  saveResetToken: async (email, token, expires) => {
    await pool.query(
      'UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE email = ?',
      [token, expires, email]
    );
  },

  findByResetToken: async (token) => {
    const [rows] = await pool.query(
      'SELECT * FROM users WHERE reset_token = ? AND reset_token_expires > NOW()',
      [token]
    );
    return rows[0];
  },

  clearResetToken: async (id, newPasswordHash) => {
    await pool.query(
      'UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expires = NULL WHERE id = ?',
      [newPasswordHash, id]
    );
  },
};

  
module.exports = UserModel;