const pool = require('../config/db');

const ProductModel = {
  // Lấy tất cả sản phẩm (cho user) — loại bỏ sản phẩm đã soft-delete
  getAll: async ({ category_id, search }) => {
    let query = `
      SELECT p.*, c.name AS category_name
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE p.is_available = 1
        AND (p.is_deleted IS NULL OR p.is_deleted = 0)
    `;
    const params = [];

    if (category_id) {
      query += ' AND p.category_id = ?';
      params.push(category_id);
    }
    if (search) {
      query += ' AND (p.name LIKE ? OR p.description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY p.created_at DESC';
    const [rows] = await pool.query(query, params);
    return rows;
  },

  // Lấy tất cả sản phẩm cho ADMIN (kể cả đã ẩn)
  getAllAdmin: async () => {
    const [rows] = await pool.query(
      `SELECT p.*, c.name AS category_name
       FROM products p
       JOIN categories c ON c.id = p.category_id
       ORDER BY p.is_deleted ASC, p.created_at DESC`
    );
    return rows;
  },

  findById: async (id) => {
    const [rows] = await pool.query(
      `SELECT p.*, c.name AS category_name
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE p.id = ?`,
      [id]
    );
    return rows[0];
  },
};

module.exports = ProductModel;