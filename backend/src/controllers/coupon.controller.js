const pool = require('../config/db');

const getAvailableCoupons = async (req, res) => {
  try {
    const user_id = req.user?.id || null;
    const [rows] = await pool.query(
      `SELECT c.*,
        ${user_id ? `(SELECT COUNT(*) FROM user_coupons uc WHERE uc.coupon_id = c.id AND uc.user_id = ${pool.escape(user_id)}) AS collected` : '0 AS collected'}
       FROM coupons c
       WHERE c.is_active = 1
         AND (c.expires_at IS NULL OR c.expires_at > NOW())
         AND (c.max_uses IS NULL OR c.used_count < c.max_uses)
       ORDER BY c.created_at DESC`
    );
    res.json({ coupons: rows });
  } catch (e) { res.status(500).json({ message: 'Lỗi server', error: e.message }); }
};

const collectCoupon = async (req, res) => {
  try {
    const { coupon_id } = req.body;
    const [existing] = await pool.query('SELECT id FROM user_coupons WHERE user_id=? AND coupon_id=?', [req.user.id, coupon_id]);
    if (existing.length > 0) return res.status(400).json({ message: 'Bạn đã nhận phiếu này rồi' });
    const [coupon] = await pool.query('SELECT * FROM coupons WHERE id=? AND is_active=1', [coupon_id]);
    if (!coupon[0]) return res.status(404).json({ message: 'Phiếu không tồn tại' });
    await pool.query('INSERT INTO user_coupons (user_id, coupon_id) VALUES (?,?)', [req.user.id, coupon_id]);
    res.json({ message: 'Nhận phiếu thành công!' });
  } catch (e) { res.status(500).json({ message: 'Lỗi server', error: e.message }); }
};

const getMyCoupons = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.*, uc.collected_at FROM user_coupons uc
       JOIN coupons c ON c.id = uc.coupon_id
       WHERE uc.user_id=? AND c.is_active=1
         AND (c.expires_at IS NULL OR c.expires_at > NOW())
       ORDER BY uc.collected_at DESC`,
      [req.user.id]
    );
    res.json({ coupons: rows });
  } catch (e) { res.status(500).json({ message: 'Lỗi server', error: e.message }); }
};

const validateCoupon = async (req, res) => {
  try {
    const { code, order_total } = req.body;
    if (!code) return res.status(400).json({ message: 'Vui lòng nhập mã' });
    const [rows] = await pool.query(
      `SELECT * FROM coupons WHERE code=? AND is_active=1
         AND (expires_at IS NULL OR expires_at > NOW())
         AND (max_uses IS NULL OR used_count < max_uses)`,
      [code.trim().toUpperCase()]
    );
    if (!rows[0]) return res.status(404).json({ message: 'Mã giảm giá không hợp lệ hoặc đã hết hạn' });
    const c = rows[0];
    if (order_total < c.min_order) {
      return res.status(400).json({ message: `Đơn hàng tối thiểu ${Number(c.min_order).toLocaleString('vi-VN')}đ` });
    }
    let discount = c.discount_type === 'percent'
      ? Math.round((order_total * c.discount_value) / 100)
      : Number(c.discount_value);
    discount = Math.min(discount, order_total);
    res.json({
      valid: true,
      coupon: { code: c.code, discount_type: c.discount_type, discount_value: Number(c.discount_value) },
      discount_amount: discount,
      message: c.discount_type === 'percent'
        ? `Giảm ${c.discount_value}% — Tiết kiệm ${discount.toLocaleString('vi-VN')}đ`
        : `Giảm ${Number(c.discount_value).toLocaleString('vi-VN')}đ`,
    });
  } catch (e) { res.status(500).json({ message: 'Lỗi server', error: e.message }); }
};

// ADMIN
const adminGetCoupons = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.*, (SELECT COUNT(*) FROM user_coupons uc WHERE uc.coupon_id=c.id) AS collected_count
       FROM coupons c ORDER BY c.created_at DESC`
    );
    res.json({ coupons: rows });
  } catch (e) { res.status(500).json({ message: 'Lỗi server', error: e.message }); }
};

const adminCreateCoupon = async (req, res) => {
  try {
    const { code, description, discount_type, discount_value, min_order, max_uses, expires_at } = req.body;
    if (!code || !discount_type || !discount_value) return res.status(400).json({ message: 'Thiếu thông tin bắt buộc' });
    const [r] = await pool.query(
      `INSERT INTO coupons (code,description,discount_type,discount_value,min_order,max_uses,expires_at)
       VALUES (?,?,?,?,?,?,?)`,
      [code.trim().toUpperCase(), description||null, discount_type, discount_value, min_order||0, max_uses||null, expires_at||null]
    );
    const [c] = await pool.query('SELECT * FROM coupons WHERE id=?', [r.insertId]);
    res.status(201).json({ message: 'Tạo mã thành công', coupon: c[0] });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return res.status(400).json({ message: 'Mã này đã tồn tại' });
    res.status(500).json({ message: 'Lỗi server', error: e.message });
  }
};

const adminUpdateCoupon = async (req, res) => {
  try {
    const { description, discount_type, discount_value, min_order, max_uses, expires_at, is_active } = req.body;
    await pool.query(
      `UPDATE coupons SET description=?,discount_type=?,discount_value=?,min_order=?,max_uses=?,expires_at=?,is_active=? WHERE id=?`,
      [description||null, discount_type, discount_value, min_order||0, max_uses||null, expires_at||null, is_active, req.params.id]
    );
    const [c] = await pool.query('SELECT * FROM coupons WHERE id=?', [req.params.id]);
    res.json({ message: 'Cập nhật thành công', coupon: c[0] });
  } catch (e) { res.status(500).json({ message: 'Lỗi server', error: e.message }); }
};

const adminDeleteCoupon = async (req, res) => {
  try {
    await pool.query('DELETE FROM coupons WHERE id=?', [req.params.id]);
    res.json({ message: 'Xóa mã thành công' });
  } catch (e) { res.status(500).json({ message: 'Lỗi server', error: e.message }); }
};

module.exports = {
  getAvailableCoupons, collectCoupon, getMyCoupons, validateCoupon,
  adminGetCoupons, adminCreateCoupon, adminUpdateCoupon, adminDeleteCoupon,
};