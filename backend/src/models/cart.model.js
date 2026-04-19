const pool = require('../config/db');

const CartModel = {
  getOrCreateCart: async (user_id) => {
    let [rows] = await pool.query('SELECT * FROM carts WHERE user_id = ?', [user_id]);
    if (rows.length === 0) {
      const [result] = await pool.query('INSERT INTO carts (user_id) VALUES (?)', [user_id]);
      return { id: result.insertId, user_id };
    }
    return rows[0];
  },

  getCartItems: async (cart_id) => {
    const [rows] = await pool.query(
      `SELECT ci.id, ci.quantity, ci.product_id,
              p.name, p.price, p.image_url, p.stock_quantity,
              (ci.quantity * p.price) AS subtotal
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.cart_id = ?`,
      [cart_id]
    );
    return rows;
  },

  findItem: async (cart_id, product_id) => {
    const [rows] = await pool.query(
      'SELECT * FROM cart_items WHERE cart_id = ? AND product_id = ?',
      [cart_id, product_id]
    );
    return rows[0];
  },

  addItem: async (cart_id, product_id, quantity) => {
    const existing = await CartModel.findItem(cart_id, product_id);
    if (existing) {
      await pool.query(
        'UPDATE cart_items SET quantity = quantity + ? WHERE cart_id = ? AND product_id = ?',
        [quantity, cart_id, product_id]
      );
    } else {
      await pool.query(
        'INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)',
        [cart_id, product_id, quantity]
      );
    }
  },

  updateItem: async (cart_id, product_id, quantity) => {
    await pool.query(
      'UPDATE cart_items SET quantity = ? WHERE cart_id = ? AND product_id = ?',
      [quantity, cart_id, product_id]
    );
  },

  removeItem: async (cart_id, product_id) => {
    await pool.query(
      'DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?',
      [cart_id, product_id]
    );
  },

  clearCart: async (cart_id) => {
    await pool.query('DELETE FROM cart_items WHERE cart_id = ?', [cart_id]);
  },
};

module.exports = CartModel;