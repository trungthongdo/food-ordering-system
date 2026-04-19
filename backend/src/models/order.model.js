const pool = require('../config/db');

const OrderModel = {
  create: async ({ user_id, delivery_address, receiver_name, receiver_phone, note, items, total_amount, coupon_code, discount_amount }) => {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [orderResult] = await conn.query(
        `INSERT INTO orders (user_id, delivery_address, receiver_name, receiver_phone, note, total_amount, coupon_code, discount_amount)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [user_id, delivery_address, receiver_name, receiver_phone, note || null, total_amount, coupon_code || null, discount_amount || 0]
      );
      const order_id = orderResult.insertId;

      for (const item of items) {
        await conn.query(
          `INSERT INTO order_items (order_id, product_id, quantity, unit_price, subtotal)
           VALUES (?, ?, ?, ?, ?)`,
          [order_id, item.product_id, item.quantity, item.price, item.subtotal]
        );
      }

      // Tăng used_count nếu có coupon
      if (coupon_code) {
        await conn.query(
          'UPDATE coupons SET used_count = used_count + 1 WHERE code = ?',
          [coupon_code]
        );
      }

      await conn.commit();
      return order_id;
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  },

  getByUser: async (user_id) => {
    const [rows] = await pool.query(
      `SELECT id, delivery_address, receiver_name, receiver_phone,
              status, total_amount, discount_amount, coupon_code, note, created_at
       FROM orders WHERE user_id = ? ORDER BY created_at DESC`,
      [user_id]
    );
    return rows;
  },

  getDetailById: async (order_id, user_id) => {
    const [orders] = await pool.query(
      `SELECT o.*, u.full_name, u.email, u.phone
       FROM orders o
       JOIN users u ON u.id = o.user_id
       WHERE o.id = ? AND (o.user_id = ? OR ? IS NULL)`,
      [order_id, user_id, user_id]
    );
    if (!orders[0]) return null;

    const [items] = await pool.query(
      `SELECT oi.*, p.name, p.image_url, p.description
       FROM order_items oi
       JOIN products p ON p.id = oi.product_id
       WHERE oi.order_id = ?`,
      [order_id]
    );

    return { ...orders[0], items };
  },

  // Dành cho admin — không cần check user_id
  getDetailByIdAdmin: async (order_id) => {
    const [orders] = await pool.query(
      `SELECT o.*, u.full_name, u.email, u.phone
       FROM orders o
       JOIN users u ON u.id = o.user_id
       WHERE o.id = ?`,
      [order_id]
    );
    if (!orders[0]) return null;

    const [items] = await pool.query(
      `SELECT oi.*, p.name, p.image_url
       FROM order_items oi
       JOIN products p ON p.id = oi.product_id
       WHERE oi.order_id = ?`,
      [order_id]
    );

    return { ...orders[0], items };
  },
};

module.exports = OrderModel;