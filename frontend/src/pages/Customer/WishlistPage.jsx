import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiHeart, FiShoppingCart, FiTrash2, FiArrowLeft,
  FiSearch, FiCheck
} from 'react-icons/fi';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import { useAuth } from '../../context/AuthContext';
import wishlistService from '../../services/wishlistservice.js';
import cartService from '../../services/cartService';

function flyToCart(sourceEl) {
  const cartBtn = document.getElementById('cart-icon-btn');
  if (!cartBtn || !sourceEl) return;
  const srcRect = sourceEl.getBoundingClientRect();
  const cartRect = cartBtn.getBoundingClientRect();
  const dot = document.createElement('div');
  dot.style.cssText = `position:fixed;width:14px;height:14px;border-radius:50%;background:#C84B11;z-index:9999;pointer-events:none;left:${srcRect.left+srcRect.width/2-7}px;top:${srcRect.top+srcRect.height/2-7}px;transition:all 0.6s cubic-bezier(0.25,0.46,0.45,0.94);opacity:1;`;
  document.body.appendChild(dot);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    dot.style.left=`${cartRect.left+cartRect.width/2-7}px`;
    dot.style.top=`${cartRect.top+cartRect.height/2-7}px`;
    dot.style.transform='scale(0.2)';dot.style.opacity='0';
  }));
  setTimeout(() => {
    dot.remove();
    cartBtn.style.transition='transform 0.15s';
    cartBtn.style.transform='scale(1.3)';
    setTimeout(()=>cartBtn.style.transform='scale(1)',180);
  }, 600);
}

export default function WishlistPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [addedIds, setAddedIds] = useState({});

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    wishlistService.getWishlist()
      .then(r => setItems(r.data.wishlist))
      .finally(() => setLoading(false));
  }, [user]);

  const handleRemove = async (productId) => {
    await wishlistService.toggle(productId);
    setItems(prev => prev.filter(i => i.product_id !== productId));
  };

  const handleAddToCart = async (e, product) => {
    e.stopPropagation();
    flyToCart(e.currentTarget);
    try {
      await cartService.addToCart(product.product_id, 1);
      setAddedIds(prev => ({ ...prev, [product.product_id]: true }));
      setTimeout(() => setAddedIds(prev => ({ ...prev, [product.product_id]: false })), 2000);
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi');
    }
  };

  const filtered = items.filter(i =>
    search === '' || i.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <Navbar />
      <div style={S.page}>
        {/* Header */}
        <div style={S.header}>
          <div>
            <div style={S.breadcrumb}>
              <span style={S.breadLink} onClick={() => navigate('/')}>Trang chủ</span>
              <span style={S.sep}> / </span>
              <span style={S.breadCur}>Yêu thích</span>
            </div>
            <h1 style={S.title}>
              <FiHeart size={28} color="#C84B11" fill="#C84B11" style={{ marginRight: 10 }} />
              Danh sách yêu thích
            </h1>
            <p style={S.subtitle}>
              {items.length > 0 ? `${items.length} món ăn bạn đã lưu` : 'Chưa có món ăn nào được lưu'}
            </p>
          </div>
          {items.length > 0 && (
            <div style={S.searchBox}>
              <FiSearch size={14} color="#B08070" />
              <input
                placeholder="Tìm trong danh sách..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={S.searchInput}
              />
            </div>
          )}
        </div>

        {loading ? (
          <div style={S.loading}>Đang tải...</div>
        ) : items.length === 0 ? (
          <div style={S.empty}>
            <div style={S.emptyIcon}>
              <FiHeart size={48} color="#F0D5C8" />
            </div>
            <h2 style={S.emptyTitle}>Danh sách yêu thích trống</h2>
            <p style={S.emptyDesc}>Hãy khám phá thực đơn và bấm vào tim để lưu món yêu thích!</p>
            <button style={S.exploreBtn} onClick={() => navigate('/products')}>
              <FiArrowLeft size={14} /> Khám phá thực đơn
            </button>
          </div>
        ) : (
          <>
            <div style={S.grid}>
              {filtered.map(item => (
                <div
                  key={item.id}
                  style={S.card}
                  onMouseEnter={e => { e.currentTarget.style.transform='translateY(-4px)'; e.currentTarget.style.boxShadow='0 8px 24px rgba(200,75,17,0.14)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform='translateY(0)'; e.currentTarget.style.boxShadow='0 2px 12px rgba(200,75,17,0.07)'; }}
                >
                  {/* Image */}
                  <div style={S.imgWrap} onClick={() => navigate(`/products/${item.product_id}`)}>
                    {item.image_url
                      ? <img src={item.image_url} alt={item.name} style={S.img} />
                      : <div style={S.imgPh}>🍜</div>
                    }
                    {!item.is_available && <div style={S.soldOut}>Hết hàng</div>}
                    {/* Remove button */}
                    <button
                      style={S.removeBtn}
                      onClick={e => { e.stopPropagation(); handleRemove(item.product_id); }}
                      title="Xóa khỏi yêu thích"
                    >
                      <FiTrash2 size={13} color="#DC2626" />
                    </button>
                  </div>

                  {/* Body */}
                  <div style={S.body}>
                    <div style={S.cat}>{item.category_name}</div>
                    <div style={S.name} onClick={() => navigate(`/products/${item.product_id}`)}>
                      {item.name}
                    </div>
                    {item.description && <div style={S.desc}>{item.description}</div>}
                    <div style={S.footer}>
                      <div style={S.price}>{Number(item.price).toLocaleString('vi-VN')}đ</div>
                      <button
                        style={{
                          ...S.cartBtn,
                          ...(addedIds[item.product_id] ? S.cartBtnDone : {}),
                          ...(!item.is_available ? S.cartBtnOff : {}),
                        }}
                        onClick={e => handleAddToCart(e, item)}
                        disabled={!item.is_available}
                      >
                        {addedIds[item.product_id]
                          ? <><FiCheck size={13} strokeWidth={3}/> Đã thêm</>
                          : <><FiShoppingCart size={13}/> Thêm vào giỏ</>
                        }
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filtered.length === 0 && search && (
              <div style={S.noResult}>
                <FiSearch size={28} color="#F0D5C8" />
                <p>Không tìm thấy món nào khớp với "<strong>{search}</strong>"</p>
              </div>
            )}

            {/* Quick actions */}
            {items.length > 0 && (
              <div style={S.actions}>
                <button
                  style={S.addAllBtn}
                  onClick={async () => {
                    for (const item of items.filter(i => i.is_available)) {
                      try { await cartService.addToCart(item.product_id, 1); } catch(e) {}
                    }
                    navigate('/cart');
                  }}
                >
                  <FiShoppingCart size={15} /> Thêm tất cả vào giỏ hàng
                </button>
                <button
                  style={S.clearBtn}
                  onClick={async () => {
                    if (!window.confirm('Xóa tất cả khỏi danh sách yêu thích?')) return;
                    for (const item of items) {
                      await wishlistService.toggle(item.product_id);
                    }
                    setItems([]);
                  }}
                >
                  <FiTrash2 size={14} /> Xóa tất cả
                </button>
              </div>
            )}
          </>
        )}
      </div>
      <Footer />
    </div>
  );
}

const S = {
  page: { maxWidth: 1200, margin: '0 auto', padding: '40px 24px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32 },
  breadcrumb: { display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, marginBottom: 8 },
  breadLink: { color: '#7A4A2A', cursor: 'pointer' },
  sep: { color: '#B08070' },
  breadCur: { color: '#1A0A00', fontWeight: 500 },
  title: { fontSize: 28, fontWeight: 800, color: '#1A0A00', display: 'flex', alignItems: 'center', marginBottom: 6 },
  subtitle: { fontSize: 14, color: '#7A4A2A' },
  searchBox: { display: 'flex', alignItems: 'center', gap: 8, background: 'white', border: '1px solid #F0D5C8', borderRadius: 24, padding: '10px 18px', width: 260 },
  searchInput: { border: 'none', outline: 'none', fontSize: 13, background: 'transparent', flex: 1 },
  loading: { textAlign: 'center', padding: 80, color: '#7A4A2A' },
  empty: { textAlign: 'center', padding: '80px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 },
  emptyIcon: { width: 96, height: 96, borderRadius: '50%', background: '#FFF5F0', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 20, fontWeight: 700, color: '#1A0A00' },
  emptyDesc: { fontSize: 14, color: '#7A4A2A', maxWidth: 380, textAlign: 'center', lineHeight: 1.6 },
  exploreBtn: { display: 'flex', alignItems: 'center', gap: 8, background: '#C84B11', color: 'white', border: 'none', padding: '12px 24px', borderRadius: 10, fontWeight: 600, cursor: 'pointer', fontSize: 14 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 32 },
  card: { background: 'white', borderRadius: 14, overflow: 'hidden', boxShadow: '0 2px 12px rgba(200,75,17,0.07)', transition: 'transform 0.2s, box-shadow 0.2s' },
  imgWrap: { position: 'relative', paddingTop: '65%', background: '#FFF5F0', cursor: 'pointer' },
  img: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' },
  imgPh: { position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48 },
  soldOut: { position: 'absolute', top: 8, left: 8, background: 'rgba(0,0,0,0.55)', color: 'white', fontSize: 11, padding: '3px 10px', borderRadius: 20 },
  removeBtn: { position: 'absolute', top: 8, right: 8, width: 30, height: 30, borderRadius: '50%', background: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.1)' },
  body: { padding: '12px 14px 14px' },
  cat: { fontSize: 11, color: '#C84B11', fontWeight: 600, marginBottom: 3, textTransform: 'uppercase', letterSpacing: 0.4 },
  name: { fontWeight: 600, fontSize: 15, color: '#1A0A00', marginBottom: 4, cursor: 'pointer' },
  desc: { fontSize: 12, color: '#7A4A2A', lineHeight: 1.5, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', marginBottom: 8 },
  footer: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  price: { fontWeight: 700, fontSize: 16, color: '#C84B11' },
  cartBtn: { background: '#C84B11', color: 'white', border: 'none', borderRadius: 8, padding: '7px 11px', fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, transition: 'background 0.2s' },
  cartBtnDone: { background: '#059669' },
  cartBtnOff: { background: '#ccc', cursor: 'not-allowed' },
  noResult: { textAlign: 'center', padding: '40px 0', color: '#7A4A2A', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 },
  actions: { display: 'flex', justifyContent: 'center', gap: 14, paddingTop: 16, borderTop: '1px solid #F0D5C8' },
  addAllBtn: { display: 'flex', alignItems: 'center', gap: 8, background: '#C84B11', color: 'white', border: 'none', padding: '11px 24px', borderRadius: 10, fontWeight: 600, cursor: 'pointer', fontSize: 14 },
  clearBtn: { display: 'flex', alignItems: 'center', gap: 8, background: 'none', color: '#DC2626', border: '1.5px solid #FEE2E2', padding: '11px 20px', borderRadius: 10, fontWeight: 600, cursor: 'pointer', fontSize: 14 },
};
