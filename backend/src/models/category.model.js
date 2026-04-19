const pool = require('../config/db');

const CategoryModel = {
  getAll: async () => {
    const [rows] = await pool.query(
      'SELECT * FROM categories WHERE is_active = 1 ORDER BY sort_order'
    );
    return rows;
  },
};

module.exports = CategoryModel;