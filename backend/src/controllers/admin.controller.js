const pool = require('../config/db');
const ProductModel = require('../models/product.model');
const OrderModel = require('../models/order.model');

// ── Thực đơn ─────────────────────────────────────────────────
const createProduct = async (req, res) => {
  try {
    const { category_id, name, description, price, image_url, stock_quantity } = req.body;
    if (!category_id || !name || !price) return res.status(400).json({ message: 'Thiếu thông tin bắt buộc' });
    const qty = Number(stock_quantity) || 0;
    const [result] = await pool.query(
      `INSERT INTO products (category_id, name, description, price, image_url, stock_quantity, is_available)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [category_id, name, description||null, price, image_url||null, qty, qty > 0 ? 1 : 0]
    );
    const product = await ProductModel.findById(result.insertId);
    res.status(201).json({ message: 'Thêm món ăn thành công', product });
  } catch (e) { res.status(500).json({ message: 'Lỗi server', error: e.message }); }
};

const updateProduct = async (req, res) => {
  try {
    const { name, description, price, image_url, category_id, is_available, stock_quantity, is_deleted } = req.body;
    const qty = stock_quantity !== undefined ? Number(stock_quantity) : undefined;
    const availableVal = qty !== undefined ? (qty > 0 ? Number(is_available ?? 1) : 0) : Number(is_available ?? 0);

    // Hỗ trợ khôi phục (is_deleted = 0) khi admin restore
    const deletedVal = is_deleted !== undefined ? Number(is_deleted) : undefined;

    let query = `UPDATE products SET name=?, description=?, price=?, image_url=?, category_id=?, is_available=?, updated_at=NOW()`;
    const params = [name, description||null, price, image_url||null, category_id, availableVal];

    if (qty !== undefined) { query += ', stock_quantity=?'; params.push(qty); }
    if (deletedVal !== undefined) { query += ', is_deleted=?'; params.push(deletedVal); }

    query += ' WHERE id=?';
    params.push(req.params.id);

    await pool.query(query, params);
    const product = await ProductModel.findById(req.params.id);
    res.json({ message: 'Cập nhật thành công', product });
  } catch (e) { res.status(500).json({ message: 'Lỗi server', error: e.message }); }
};

// Soft delete — ẩn nếu đã có trong đơn hàng, xóa hẳn nếu chưa
const deleteProduct = async (req, res) => {
  try {
    const [inOrders] = await pool.query(
      'SELECT COUNT(*) AS cnt FROM order_items WHERE product_id = ?', [req.params.id]
    );
    if (inOrders[0].cnt > 0) {
      await pool.query('UPDATE products SET is_deleted=1, is_available=0, updated_at=NOW() WHERE id=?', [req.params.id]);
      res.json({ message: 'Đã ẩn món ăn khỏi menu (món này đã có trong lịch sử đơn hàng)' });
    } else {
      await pool.query('DELETE FROM products WHERE id=?', [req.params.id]);
      res.json({ message: 'Xóa món ăn thành công' });
    }
  } catch (e) { res.status(500).json({ message: 'Lỗi server', error: e.message }); }
};

// ── Kho ──────────────────────────────────────────────────────
const updateStock = async (req, res) => {
  try {
    const productId = req.params.id;
    const quantity_change = Number(req.body.quantity_change);
    const note = req.body.note || null;
    if (!quantity_change || isNaN(quantity_change)) return res.status(400).json({ message: 'Số lượng không hợp lệ' });

    const [rows] = await pool.query('SELECT stock_quantity FROM products WHERE id=?', [productId]);
    if (!rows[0]) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });

    const currentStock = Number(rows[0].stock_quantity);
    const newStock = Math.max(0, currentStock + quantity_change);

    await pool.query(
      `UPDATE products SET stock_quantity=?, is_available=IF(?> 0,1,0), is_deleted=0, updated_at=NOW() WHERE id=?`,
      [newStock, newStock, productId]
    );

    await pool.query(
      `INSERT INTO inventory_logs (product_id, created_by, change_type, quantity_change, note)
       VALUES (?, ?, 'restock', ?, ?)`,
      [productId, req.user.id, quantity_change, note]
    );

    const product = await ProductModel.findById(productId);
    res.json({ message: `Tồn kho cập nhật: ${currentStock} → ${newStock}`, product, old_stock: currentStock, new_stock: newStock });
  } catch (e) { res.status(500).json({ message: 'Lỗi server', error: e.message }); }
};

// ── Đơn hàng ─────────────────────────────────────────────────
const getAllOrders = async (req, res) => {
  try {
    const { status } = req.query;
    let q = `SELECT o.*, u.full_name, u.email, u.phone FROM orders o JOIN users u ON u.id=o.user_id`;
    const params = [];
    if (status) { q += ' WHERE o.status=?'; params.push(status); }
    q += ' ORDER BY o.created_at DESC';
    const [orders] = await pool.query(q, params);
    res.json({ orders });
  } catch (e) { res.status(500).json({ message: 'Lỗi server', error: e.message }); }
};

const getOrderDetail = async (req, res) => {
  try {
    const order = await OrderModel.getDetailByIdAdmin(req.params.id);
    if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    res.json({ order });
  } catch (e) { res.status(500).json({ message: 'Lỗi server', error: e.message }); }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const valid = ['pending','confirmed','delivering','completed','cancelled'];
    if (!valid.includes(status)) return res.status(400).json({ message: 'Trạng thái không hợp lệ' });
    await pool.query('UPDATE orders SET status=?, updated_at=NOW() WHERE id=?', [status, req.params.id]);
    res.json({ message: 'Cập nhật trạng thái thành công' });
  } catch (e) { res.status(500).json({ message: 'Lỗi server', error: e.message }); }
};

// ── Thống kê ─────────────────────────────────────────────────
const getStats = async (req, res) => {
  try {
    const [byDate]  = await pool.query('SELECT * FROM v_revenue_by_date LIMIT 30');
    const [byMonth] = await pool.query('SELECT * FROM v_revenue_by_month LIMIT 12');
    const [topProd] = await pool.query('SELECT * FROM v_top_products LIMIT 10');
    const [sum] = await pool.query(`
      SELECT COUNT(*) AS total_orders,
        SUM(CASE WHEN status='completed' THEN 1 ELSE 0 END) AS completed,
        SUM(CASE WHEN status='pending'   THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN status='cancelled' THEN 1 ELSE 0 END) AS cancelled,
        SUM(CASE WHEN status='completed' THEN total_amount ELSE 0 END) AS total_revenue
      FROM orders
    `);
    res.json({ summary:sum[0], revenue_by_date:byDate, revenue_by_month:byMonth, top_products:topProd });
  } catch (e) { res.status(500).json({ message: 'Lỗi server', error: e.message }); }
};

module.exports = { createProduct, updateProduct, deleteProduct, getAllOrders, getOrderDetail, updateOrderStatus, updateStock, getStats };