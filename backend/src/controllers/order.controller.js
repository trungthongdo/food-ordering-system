const OrderModel = require('../models/order.model');
const CartModel = require('../models/cart.model');

const createOrder = async (req, res) => {
  try {
    const { delivery_address, receiver_name, receiver_phone, note, coupon_code, discount_amount } = req.body;

    if (!delivery_address || !receiver_name || !receiver_phone) {
      return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin giao hàng' });
    }

    const cart = await CartModel.getOrCreateCart(req.user.id);
    const items = await CartModel.getCartItems(cart.id);
    if (items.length === 0) return res.status(400).json({ message: 'Giỏ hàng đang trống' });

    const subtotal = items.reduce((sum, item) => sum + Number(item.subtotal), 0);
    const discAmt = Number(discount_amount) || 0;
    const total_amount = Math.max(0, subtotal - discAmt) + 20000; // + phí ship

    const order_id = await OrderModel.create({
      user_id: req.user.id,
      delivery_address,
      receiver_name,
      receiver_phone,
      note,
      items,
      total_amount,
      coupon_code: coupon_code || null,
      discount_amount: discAmt,
    });

    await CartModel.clearCart(cart.id);
    const order = await OrderModel.getDetailById(order_id, req.user.id);
    res.status(201).json({ message: 'Đặt hàng thành công', order });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const orders = await OrderModel.getByUser(req.user.id);
    res.json({ orders });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

const getOrderDetail = async (req, res) => {
  try {
    const order = await OrderModel.getDetailById(req.params.id, req.user.id);
    if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    res.json({ order });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

module.exports = { createOrder, getMyOrders, getOrderDetail };