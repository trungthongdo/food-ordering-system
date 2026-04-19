const CartModel = require('../models/cart.model');
const ProductModel = require('../models/product.model');

const getCart = async (req, res) => {
  try {
    const cart = await CartModel.getOrCreateCart(req.user.id);
    const items = await CartModel.getCartItems(cart.id);
    const total = items.reduce((sum, item) => sum + Number(item.subtotal), 0);
    res.json({ cart_id: cart.id, items, total });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

const addToCart = async (req, res) => {
  try {
    const { product_id, quantity = 1 } = req.body;

    if (!product_id) {
      return res.status(400).json({ message: 'Thiếu product_id' });
    }

    const product = await ProductModel.findById(product_id);
    if (!product) {
      return res.status(404).json({ message: 'Không tìm thấy món ăn' });
    }
    if (!product.is_available || product.stock_quantity < quantity) {
      return res.status(400).json({ message: 'Món ăn không đủ số lượng' });
    }

    const cart = await CartModel.getOrCreateCart(req.user.id);
    await CartModel.addItem(cart.id, product_id, quantity);

    const items = await CartModel.getCartItems(cart.id);
    const total = items.reduce((sum, item) => sum + Number(item.subtotal), 0);
    res.json({ message: 'Đã thêm vào giỏ hàng', items, total });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

const updateCartItem = async (req, res) => {
  try {
    const { product_id, quantity } = req.body;

    if (quantity < 1) {
      return res.status(400).json({ message: 'Số lượng phải lớn hơn 0' });
    }

    const product = await ProductModel.findById(product_id);
    if (product.stock_quantity < quantity) {
      return res.status(400).json({ message: 'Không đủ hàng trong kho' });
    }

    const cart = await CartModel.getOrCreateCart(req.user.id);
    await CartModel.updateItem(cart.id, product_id, quantity);

    const items = await CartModel.getCartItems(cart.id);
    const total = items.reduce((sum, item) => sum + Number(item.subtotal), 0);
    res.json({ message: 'Đã cập nhật giỏ hàng', items, total });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

const removeFromCart = async (req, res) => {
  try {
    const { product_id } = req.params;
    const cart = await CartModel.getOrCreateCart(req.user.id);
    await CartModel.removeItem(cart.id, product_id);

    const items = await CartModel.getCartItems(cart.id);
    const total = items.reduce((sum, item) => sum + Number(item.subtotal), 0);
    res.json({ message: 'Đã xóa khỏi giỏ hàng', items, total });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

module.exports = { getCart, addToCart, updateCartItem, removeFromCart };