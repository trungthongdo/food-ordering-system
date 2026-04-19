import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import ProductCard from '../../components/common/ProductCard';
import cartService from '../../services/cartService';
import productService from '../../services/productService';

export default function CartPage() {
  const navigate = useNavigate();
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  const fetchCart = async () => {
    try {
      const res = await cartService.getCart();
      setCart(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
    productService.getProducts({}).then(res =>
      setSuggestions(res.data.products.slice(0, 3))
    );
  }, []);

  const handleQty = async (product_id, newQty) => {
    if (newQty < 1) return;
    setUpdating(product_id);
    try {
      await cartService.updateItem(product_id, newQty);
      await fetchCart();
    } finally {
      setUpdating(null);
    }
  };

  const handleRemove = async (product_id) => {
    setUpdating(product_id);
    try {
      await cartService.removeItem(product_id);
      await fetchCart();
    } finally {
      setUpdating(null);
    }
  };

  const shippingFee = cart.items.length > 0 ? 20000 : 0;
  const totalWithShipping = cart.total + shippingFee;

  if (loading) return <div><Navbar /><div style={{ textAlign: 'center', padding: 80, color: '#7A4A2A' }}>Đang tải...</div></div>;

  return (
    <div>
      <Navbar />
      <div style={styles.page}>
        <h1 style={styles.title}>Giỏ hàng của bạn</h1>

        {cart.items.length === 0 ? (
          <div style={styles.empty}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>🛒</div>
            <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>Giỏ hàng trống</div>
            <div style={{ fontSize: 14, color: '#7A4A2A', marginBottom: 24 }}>Hãy thêm món ăn yêu thích của bạn</div>
            <button style={styles.shopBtn} onClick={() => navigate('/products')}>
              Khám phá thực đơn
            </button>
          </div>
        ) : (
          <div style={styles.layout}>
            {/* Left — Cart items */}
            <div style={styles.left}>
              {cart.items.map(item => (
                <div key={item.id} style={styles.cartItem}>
                  <div style={styles.itemImg}>
                    {item.image_url
                      ? <img src={item.image_url} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 10 }} />
                      : <span style={{ fontSize: 32 }}>🍜</span>
                    }
                  </div>
                  <div style={styles.itemInfo}>
                    <div style={styles.itemName}>{item.name}</div>
                    <div style={styles.itemPrice}>{Number(item.price).toLocaleString('vi-VN')}đ</div>
                  </div>
                  <div style={styles.itemQty}>
                    <button
                      style={styles.qtyBtn}
                      onClick={() => handleQty(item.product_id, item.quantity - 1)}
                      disabled={updating === item.product_id}
                    >−</button>
                    <span style={styles.qtyNum}>{item.quantity}</span>
                    <button
                      style={styles.qtyBtn}
                      onClick={() => handleQty(item.product_id, item.quantity + 1)}
                      disabled={updating === item.product_id || item.quantity >= item.stock_quantity}
                    >+</button>
                  </div>
                  <div style={styles.itemSubtotal}>
                    {Number(item.subtotal).toLocaleString('vi-VN')}đ
                  </div>
                  <button
                    style={styles.removeBtn}
                    onClick={() => handleRemove(item.product_id)}
                    disabled={updating === item.product_id}
                  >🗑</button>
                </div>
              ))}
            </div>

            {/* Right — Summary */}
            <div style={styles.right}>
              <div style={styles.summary}>
                <div style={styles.summaryTitle}>Tóm tắt đơn hàng</div>

                <div style={styles.summaryRow}>
                  <span>Tạm tính</span>
                  <span>{Number(cart.total).toLocaleString('vi-VN')}đ</span>
                </div>
                <div style={styles.summaryRow}>
                  <span>Phí giao hàng</span>
                  <span>{shippingFee.toLocaleString('vi-VN')}đ</span>
                </div>

                <div style={styles.summaryDivider} />

                <div style={styles.summaryTotal}>
                  <span>Tổng cộng</span>
                  <span style={{ color: '#C84B11' }}>
                    {totalWithShipping.toLocaleString('vi-VN')}đ
                  </span>
                </div>
                <div style={{ fontSize: 11, color: '#7A4A2A', marginTop: -8, marginBottom: 16 }}>
                  (Đã bao gồm thuế GTGT)
                </div>

                <button style={styles.checkoutBtn} onClick={() => navigate('/checkout')}>
                  Tiến hành thanh toán
                </button>
                <button style={styles.continueBtn} onClick={() => navigate('/products')}>
                  Tiếp tục mua sắm
                </button>

                {/* Voucher */}
                <div style={{ marginTop: 20 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>MÃ GIẢM GIÁ</div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      type="text"
                      placeholder="Nhập mã ưu đãi..."
                      style={styles.voucherInput}
                    />
                    <button style={styles.voucherBtn}>Áp dụng</button>
                  </div>
                </div>

                <div style={styles.secureNote}>
                Thanh toán an toàn 100% với mã hóa SSL cấp ngân hàng.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Suggestions */}
        {suggestions.length > 0 && (
          <div style={styles.suggest}>
            <h2 style={styles.suggestTitle}>Gợi ý cho bạn</h2>
            <div style={styles.suggestGrid}>
              {suggestions.map(p => <ProductCard key={p.id} product={p} onCartUpdate={fetchCart} />)}
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}

const styles = {
  page: { maxWidth: 1200, margin: '0 auto', padding: '40px 24px' },
  title: { fontSize: 28, fontWeight: 800, color: '#C84B11', marginBottom: 32 },

  empty: { textAlign: 'center', padding: '80px 0' },
  shopBtn: {
    background: '#C84B11', color: 'white', border: 'none',
    padding: '12px 32px', borderRadius: 8, fontWeight: 600, cursor: 'pointer', fontSize: 15,
  },

  layout: { display: 'grid', gridTemplateColumns: '1fr 360px', gap: 32 },
  left: { display: 'flex', flexDirection: 'column', gap: 12 },

  cartItem: {
    background: 'white', borderRadius: 12, padding: '16px 20px',
    display: 'flex', alignItems: 'center', gap: 16,
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
  },
  itemImg: {
    width: 72, height: 72, borderRadius: 10, background: '#FFF5F0',
    flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
  },
  itemInfo: { flex: 1 },
  itemName: { fontWeight: 600, fontSize: 15, color: '#1A0A00', marginBottom: 4 },
  itemPrice: { fontSize: 13, color: '#7A4A2A' },

  itemQty: {
    display: 'flex', alignItems: 'center', gap: 0,
    border: '1.5px solid #F0D5C8', borderRadius: 24, overflow: 'hidden',
  },
  qtyBtn: {
    width: 36, height: 36, background: 'none', border: 'none',
    fontSize: 18, cursor: 'pointer', color: '#C84B11', fontWeight: 600,
  },
  qtyNum: { width: 32, textAlign: 'center', fontWeight: 600, fontSize: 14 },

  itemSubtotal: { fontWeight: 700, fontSize: 15, color: '#C84B11', minWidth: 100, textAlign: 'right' },
  removeBtn: {
    background: 'none', border: 'none', fontSize: 18, cursor: 'pointer',
    opacity: 0.5, transition: 'opacity 0.2s', padding: '4px',
  },

  right: {},
  summary: {
    background: '#FFF5F0', borderRadius: 16, padding: 24,
    border: '1px solid #F0D5C8', position: 'sticky', top: 80,
  },
  summaryTitle: { fontWeight: 700, fontSize: 17, color: '#1A0A00', marginBottom: 20 },
  summaryRow: {
    display: 'flex', justifyContent: 'space-between', fontSize: 14,
    color: '#7A4A2A', marginBottom: 12,
  },
  summaryDivider: { height: 1, background: '#F0D5C8', margin: '16px 0' },
  summaryTotal: {
    display: 'flex', justifyContent: 'space-between',
    fontSize: 18, fontWeight: 700, color: '#1A0A00', marginBottom: 4,
  },
  checkoutBtn: {
    width: '100%', background: '#C84B11', color: 'white', border: 'none',
    padding: '14px', borderRadius: 10, fontWeight: 700, fontSize: 15, cursor: 'pointer',
    marginBottom: 10,
  },
  continueBtn: {
    width: '100%', background: 'none', color: '#C84B11', border: 'none',
    padding: '10px', borderRadius: 10, fontWeight: 600, fontSize: 14, cursor: 'pointer',
  },
  voucherInput: {
    flex: 1, padding: '10px 14px', borderRadius: 8, border: '1px solid #F0D5C8',
    fontSize: 13, outline: 'none',
  },
  voucherBtn: {
    background: '#1A0A00', color: 'white', border: 'none',
    padding: '10px 16px', borderRadius: 8, fontWeight: 600, cursor: 'pointer', fontSize: 13,
  },
  secureNote: { fontSize: 11, color: '#7A4A2A', marginTop: 16, textAlign: 'center' },

  suggest: { marginTop: 60 },
  suggestTitle: { fontSize: 20, fontWeight: 700, marginBottom: 20 },
  suggestGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 },
};
