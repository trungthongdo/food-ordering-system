import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import ProductCard from '../../components/common/ProductCard';
import productService from '../../services/productService';
import cartService from '../../services/cartService';
import { useAuth } from '../../context/AuthContext';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    productService.getProductById(id).then(res => {
      setProduct(res.data.product);
      productService.getProducts({ category_id: res.data.product.category_id })
        .then(r => setRelated(r.data.products.filter(p => p.id !== Number(id)).slice(0, 4)));
    }).catch(() => navigate('/products'));
  }, [id]);

  const handleAdd = async () => {
    if (!user) { navigate('/login'); return; }
    setAdding(true);
    try {
      await cartService.addToCart(product.id, quantity);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi');
    } finally {
      setAdding(false);
    }
  };

  if (!product) return (
    <div><Navbar /><div style={{ textAlign: 'center', padding: '80px', color: '#7A4A2A' }}>Đang tải...</div></div>
  );

  return (
    <div>
      <Navbar />
      <div style={styles.page}>
        {/* Breadcrumb */}
        <div style={styles.breadcrumb}>
          <span style={styles.breadLink} onClick={() => navigate('/')}>Trang chủ</span>
          <span style={styles.breadSep}> › </span>
          <span style={styles.breadLink} onClick={() => navigate('/products')}>Thực đơn</span>
          <span style={styles.breadSep}> › </span>
          <span style={styles.breadCurrent}>{product.name}</span>
        </div>

        {/* Main content */}
        <div style={styles.main}>
          {/* Image */}
          <div style={styles.imgWrap}>
            {product.image_url
              ? <img src={product.image_url} alt={product.name} style={styles.img} />
              : <div style={styles.imgPlaceholder}>🍜</div>
            }
          </div>

          {/* Info */}
          <div style={styles.info}>
            <span style={styles.categoryBadge}>{product.category_name}</span>
            <h1 style={styles.name}>{product.name}</h1>

            <div style={styles.price}>
              {Number(product.price).toLocaleString('vi-VN')}đ
            </div>

            {product.description && (
              <div style={styles.descBox}>
                <div style={styles.descTitle}>✨ Câu chuyện món ăn</div>
                <p style={styles.desc}>"{product.description}"</p>
              </div>
            )}

            <div style={styles.stockRow}>
              {product.is_available
                ? <span style={styles.inStock}>● Còn hàng ({product.stock_quantity})</span>
                : <span style={styles.outStock}>● Hết hàng</span>
              }
            </div>

            {/* Quantity + Add */}
            <div style={styles.actions}>
              <div style={styles.qtyControl}>
                <button
                  style={styles.qtyBtn}
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                >−</button>
                <span style={styles.qtyNum}>{quantity}</span>
                <button
                  style={styles.qtyBtn}
                  onClick={() => setQuantity(q => Math.min(product.stock_quantity, q + 1))}
                >+</button>
              </div>
              <button
                style={{
                  ...styles.addBtn,
                  ...(added ? styles.addBtnSuccess : {}),
                  ...(!product.is_available ? styles.addBtnDisabled : {}),
                }}
                onClick={handleAdd}
                disabled={adding || !product.is_available}
              >
                {added ? '✓ Đã thêm!' : adding ? 'Đang thêm...' : '🛒 Thêm vào giỏ hàng'}
              </button>
            </div>

            <div style={styles.metaRow}>
              <span style={styles.meta}>⏱ 15–20 phút</span>
              <span style={styles.meta}>🔥 450 Kcal</span>
            </div>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div style={styles.related}>
            <div style={styles.relatedHeader}>
              <div>
                <h2 style={styles.relatedTitle}>Món Ăn Gợi Ý Cho Bạn</h2>
                <p style={styles.relatedDesc}>Kết hợp hoàn hảo cùng {product.name}</p>
              </div>
              <span style={styles.seeAll} onClick={() => navigate('/products')}>
                Xem tất cả thực đơn →
              </span>
            </div>
            <div style={styles.relatedGrid}>
              {related.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}

const styles = {
  page: { maxWidth: 1200, margin: '0 auto', padding: '32px 24px' },
  breadcrumb: { display: 'flex', alignItems: 'center', gap: 4, marginBottom: 32, fontSize: 13 },
  breadLink: { color: '#7A4A2A', cursor: 'pointer' },
  breadSep: { color: '#B08070' },
  breadCurrent: { color: '#1A0A00', fontWeight: 500 },

  main: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, marginBottom: 64 },

  imgWrap: { borderRadius: 20, overflow: 'hidden', background: '#FFF5F0', aspectRatio: '1/1' },
  img: { width: '100%', height: '100%', objectFit: 'cover' },
  imgPlaceholder: {
    width: '100%', height: '100%', display: 'flex',
    alignItems: 'center', justifyContent: 'center', fontSize: 80,
  },

  info: { display: 'flex', flexDirection: 'column', gap: 16 },
  categoryBadge: {
    display: 'inline-block', background: '#FDE8DC', color: '#C84B11',
    padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600,
    alignSelf: 'flex-start',
  },
  name: { fontSize: 32, fontWeight: 800, color: '#1A0A00', lineHeight: 1.3 },
  price: { fontSize: 28, fontWeight: 700, color: '#C84B11' },

  descBox: {
    background: '#FFF5F0', borderRadius: 12, padding: '16px 20px',
    border: '1px solid #F0D5C8',
  },
  descTitle: { fontSize: 13, fontWeight: 600, color: '#C84B11', marginBottom: 8 },
  desc: { fontSize: 14, color: '#7A4A2A', lineHeight: 1.7, fontStyle: 'italic' },

  stockRow: { display: 'flex', alignItems: 'center' },
  inStock: { fontSize: 13, color: '#059669', fontWeight: 500 },
  outStock: { fontSize: 13, color: '#DC2626', fontWeight: 500 },

  actions: { display: 'flex', alignItems: 'center', gap: 16 },
  qtyControl: {
    display: 'flex', alignItems: 'center', gap: 0,
    border: '1.5px solid #F0D5C8', borderRadius: 32, overflow: 'hidden',
    background: 'white',
  },
  qtyBtn: {
    width: 40, height: 44, background: 'none', border: 'none',
    fontSize: 20, cursor: 'pointer', color: '#C84B11', fontWeight: 600,
  },
  qtyNum: { width: 40, textAlign: 'center', fontWeight: 600, fontSize: 16 },
  addBtn: {
    flex: 1, background: '#C84B11', color: 'white', border: 'none',
    padding: '13px 24px', borderRadius: 32, fontWeight: 600, fontSize: 15,
    cursor: 'pointer', transition: 'background 0.2s',
  },
  addBtnSuccess: { background: '#059669' },
  addBtnDisabled: { background: '#ccc', cursor: 'not-allowed' },

  metaRow: { display: 'flex', gap: 24 },
  meta: { fontSize: 13, color: '#7A4A2A' },

  related: { borderTop: '1px solid #F0D5C8', paddingTop: 48 },
  relatedHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 },
  relatedTitle: { fontSize: 22, fontWeight: 700, color: '#1A0A00' },
  relatedDesc: { fontSize: 13, color: '#7A4A2A', marginTop: 4 },
  seeAll: { fontSize: 13, color: '#C84B11', cursor: 'pointer', fontWeight: 500 },
  relatedGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 },
};
