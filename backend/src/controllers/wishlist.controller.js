const pool = require('../config/db');

const getWishlist = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT w.id, w.created_at, p.id AS product_id, p.name, p.price,
              p.image_url, p.description, p.is_available, p.stock_quantity,
              c.name AS category_name
       FROM wishlists w
       JOIN products p ON p.id = w.product_id
       JOIN categories c ON c.id = p.category_id
       WHERE w.user_id = ?
       ORDER BY w.created_at DESC`,
      [req.user.id]
    );
    res.json({ wishlist: rows });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

const toggleWishlist = async (req, res) => {
  try {
    const { product_id } = req.body;
    if (!product_id) return res.status(400).json({ message: 'Thiếu product_id' });

    const [existing] = await pool.query(
      'SELECT id FROM wishlists WHERE user_id = ? AND product_id = ?',
      [req.user.id, product_id]
    );

    if (existing.length > 0) {
      await pool.query('DELETE FROM wishlists WHERE user_id = ? AND product_id = ?', [req.user.id, product_id]);
      res.json({ liked: false, message: 'Đã xóa khỏi yêu thích' });
    } else {
      await pool.query('INSERT INTO wishlists (user_id, product_id) VALUES (?, ?)', [req.user.id, product_id]);
      res.json({ liked: true, message: 'Đã thêm vào yêu thích' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

const checkWishlist = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT product_id FROM wishlists WHERE user_id = ?',
      [req.user.id]
    );
    const likedIds = rows.map(r => r.product_id);
    res.json({ likedIds });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

module.exports = { getWishlist, toggleWishlist, checkWishlist };