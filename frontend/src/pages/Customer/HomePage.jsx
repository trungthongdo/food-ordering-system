import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiArrowRight, FiZap, FiHeart,
  FiCoffee, FiStar
} from 'react-icons/fi';
import {
  GiRiceCooker, GiNoodles, GiSoupBowl, GiIceCream, GiBread
} from 'react-icons/gi';
import { MdEmojiFoodBeverage, MdRamenDining, MdSetMeal, MdLunchDining, MdLocalDrink, MdCake } from 'react-icons/md';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import ProductCard from '../../components/common/ProductCard';
import productService from '../../services/productService';
import { ImHipster } from "react-icons/im";
const CATEGORY_ICONS = {
  'Cơm':           MdSetMeal,
  'Mì':            MdRamenDining,
  'Mì & Phở':     MdRamenDining,
  'Phở':           MdRamenDining,
  'Đồ uống':       MdLocalDrink,
  'Đồ Uống':       MdLocalDrink,
  'Tráng miệng':   MdCake,
  'Khai vị':       MdLunchDining,
  'Bánh mì':       MdLunchDining,
  'Bánh Mì':       MdLunchDining,
  'Lẩu & Nướng':  MdRamenDining,
  'Cơm chiên':     MdSetMeal,
};

const DEFAULT_CAT_ICON = MdSetMeal;

export default function HomePage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);
  const [email, setEmail] = useState('');
  const [hoveredCat, setHoveredCat] = useState(null);
  useEffect(() => {
    productService.getCategories().then(res => setCategories(res.data.categories));
    productService.getProducts({}).then(res => setProducts(res.data.products.slice(0, 8)));
  }, []);

  return (
    <div>
      <Navbar />
      <main>
        {/* ── Hero ── */}
        <div style={S.hero}>
         <div style={S.heroLeft}>
  <span style={S.heroBadge}>ƯU ĐÃI ĐỘC QUYỀN</span>
  <h1 style={S.heroTitle}>
    Giảm 30% cho đơn hàng<br />
    <span style={{ display: 'block', marginTop: '8px' }}> đầu tiên</span>
  </h1>
  <p style={S.heroDesc}>
    Khám phá hương vị truyền thống Việt Nam với phong cách đương đại tinh tế và tuyệt vời.
  </p>
  <button style={S.heroBtn} onClick={() => navigate('/products')}>
    Đặt ngay hôm nay <FiArrowRight size={16} />
  </button>
</div>
          <div style={S.heroRight}>
            <div style={S.heroCard1}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18}}>
                <div style={{ ...S.heroCardIcon, background: 'rgba(255,255,255,0.2)' }}>
                  <FiZap size={18} color="white" />
                </div>
                <span style={{ fontWeight: 600, color: 'white', fontSize: 18 }}>Giao hàng cực nhanh</span>
              </div>
              <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.85)', marginBottom: 12 }}>Đảm bảo nóng hổi trong 30 phút</p>
              <span style={S.heroCardLink}>Tìm hiểu thêm <FiArrowRight size={14} /></span>
            </div>
            <div style={S.heroCard2}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <div style={{ ...S.heroCardIcon, background: '#FDE8DC' }}>
                  <FiHeart size={18} color="#f18452" />
                </div>
                <span style={{ fontWeight: 600, color: '#1A0A00', fontSize: 18 }}>Thực đơn sức khoẻ</span>
              </div>
              <p style={{ fontSize: 15, color: '#7A4A2A', marginBottom: 12 }}>Sử dụng nguyên liệu hữu cơ</p>
              <p style={{ fontSize: 15, color: '#7A4A2A', marginBottom: 12 }}>Đảm bảo chất lượng an toàn thực phẩm</p>
              <span style={{ ...S.heroCardLink, color: '#C84B11' }}>Xem danh sách <FiArrowRight size={12} /></span>
            </div>
          </div>
        </div>

        {/* ── Categories ── */}
        <div style={S.section}>
          <div style={S.sectionHead}>
            <div>
              <h2 style={S.sectionTitle}>Khám phá theo danh mục</h2>
            </div>
            <span style={S.seeAll} onClick={() => navigate('/products')}>
              Xem tất cả <FiArrowRight size={13} />
            </span>
          </div>
           <div style={S.catRow}>
  {categories.map(cat => {
    const CatIcon = CATEGORY_ICONS[cat.name] || DEFAULT_CAT_ICON;
    const isActive = activeCategory === cat.id;
    const isHovered = hoveredCat === cat.id;

    return (
      <div
        key={cat.id}
        onMouseEnter={() => setHoveredCat(cat.id)}
        onMouseLeave={() => setHoveredCat(null)}
        style={{ 
          ...S.catItem, 
          ...(isActive ? S.catItemOn : {}),
          ...(isHovered ? { transform: 'translateY(-4px)' } : {}),
          transition: 'all 0.25s ease-in-out'
        }}
        onClick={() => { 
          setActiveCategory(cat.id); 
          navigate(`/products?category_id=${cat.id}`); 
        }}
      >
        <div style={{ 
          ...S.catIconWrap, 
          ...(isActive ? S.catIconWrapOn : isHovered ? { borderColor: '#C84B11', background: '#white' } : { borderColor: '#F0D5C8', background: 'white' }),
          borderWidth: '1.5px',
          borderStyle: 'solid'
        }}>
          <CatIcon 
            size={24} 
            color={isActive ? 'white' : '#C84B11'} 
          />
        </div>
        
        <span style={{ 
          ...S.catName, 
          ...((isActive || isHovered) 
            ? { color: '#C84B11', fontWeight: 700 } 
            : { color: '#1A0A00', fontWeight: 500 }) 
        }}>
          {cat.name}
        </span>
      </div>
    );
  })}
</div>
        </div>

        {/* ── Popular products ── */}
        <div style={S.section}>
          <div style={S.sectionHead}>
            <div>
              <h2 style={S.sectionTitle}>Món ngon phổ biến</h2>
              <p style={S.sectionDesc}>Những lựa chọn hàng đầu được thực khách yêu thích</p>
            </div>
            <span style={S.seeAll} onClick={() => navigate('/products')}>
              Xem tất cả <FiArrowRight size={13} />
            </span>
          </div>
          <div style={S.prodGrid}>
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>

        {/* ── Why us ── */}
        <div style={S.whySection}>
          {[
            { Icon: FiZap,    title: 'Giao hàng nhanh',   desc: 'Đảm bảo nóng hổi trong 30 phút' },
            { Icon: FiHeart,  title: 'Nguyên liệu tươi',  desc: 'Chọn lọc từ nông trại sạch mỗi ngày' },
            { Icon: FiStar,   title: 'Chất lượng đỉnh',   desc: 'Được đầu bếp 5 sao chế biến' },
            { Icon: FiCoffee, title: 'Đa dạng thực đơn',  desc: 'Hơn 100 món ăn Việt đặc sắc' },
            { Icon: ImHipster , title: 'Trải nghiệm tuyệt vời',  desc: 'Đặt món ngay hôm nay thôi!' },
            
          ].map(({ Icon, title, desc }) => (
            <div key={title} style={S.whyCard}>
              <div style={S.whyIcon}><Icon size={22} color="#C84B11" /></div>
              <div style={S.whyTitle}>{title}</div>
              <div style={S.whyDesc}>{desc}</div>
            </div>
          ))}
        </div>

        {/* ── Newsletter ── */}
        <div style={S.newsletter}>
          <div style={S.nlIcon}><FiHeart size={28} color="#C84B11" fill="#C84B11" /></div>
          <h2 >Nhận thông báo về món mới & Ưu đãi đặc biệt</h2>
          <p style={S.nlDesc}>Đăng ký bản tin để không bỏ lỡ bất kỳ chương trình khuyến mãi nào dành riêng cho bạn.</p>
          <div style={S.nlForm}>
            <input
              type="email"
              placeholder="Địa chỉ email của bạn"
              style={S.nlInput}
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
            <button style={S.nlBtn}>Đăng ký</button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

const S = {
 hero: { 
    maxWidth: 1200, 
    margin: '0 auto', 
    padding: '40px 24px', 
    display: 'grid', 
    gridTemplateColumns: '1.4fr 1fr', // Tỷ lệ 60/40 giúp bảng cân đối hơn
    gap: 24, 
    alignItems: 'stretch' // Ép các bảng cao bằng nhau
  },
 heroLeft: { 
    background: 'linear-gradient(135deg, #e66b2a 0%, #C84B11 60%, #E8601C 100%)', 
    borderRadius: 24, 
    padding: '56px 48px', 
    color: 'white',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center'
  },
  heroBadge: {  padding: '4px 14px', borderRadius: 20, fontSize: 14 , fontWeight: 700, letterSpacing: 1, display: 'inline-block', marginBottom: 16 },
heroTitle: { 
    fontSize: 42, 
    fontWeight: 600, 
    lineHeight: 1.2, 
    marginBottom: 20,
    letterSpacing: '-0.5px' 
  },
 heroDesc: { 
    fontSize: 15, 
    opacity: 0.9, 
    marginBottom: 32, 
    lineHeight: 1.6,
    maxWidth: '90%'
  },
  heroBtn: { 
    width: 'fit-content',
    display: 'inline-flex', 
    alignItems: 'center', 
    gap: 8, 
    background: 'white', 
    color: '#C84B11', 
    border: 'none', 
    padding: '14px 32px', 
    borderRadius: 12, 
    fontWeight: 700, 
    fontSize: 16, 
    cursor: 'pointer',
    transition: 'transform 0.2s'
  },
 heroRight: { 
    display: 'flex', 
    flexDirection: 'column', 
    gap: 20 
  },
  heroCard1: { 
    background: '#a568e7', 
    borderRadius: 24, 
    padding: '28px', 
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center'
  },
  heroCard2: { 
    background: '#93f1e1', 
    borderRadius: 24, 
    padding: '28px', 
    flex: 1,
    border: '1px solid #FDE8DC',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center'
  },
  heroCardIcon: { width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  heroCardLink: { display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 300, color: 'rgba(255,255,255,0.9)', cursor: 'pointer' },

  section: { maxWidth: 1200, margin: '0 auto', padding: '40px 24px 0' },
  sectionHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 },
  sectionTitle: { fontSize: 22, fontWeight: 700, color: '#1A0A00' },
  sectionDesc: { fontSize: 13, color: '#7A4A2A', marginTop: 4 },
  seeAll: { display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 13, color: '#C84B11', cursor: 'pointer', fontWeight: 500 },

catRow: { 
  border: '2px solid #eabfaa', 
  borderRadius: '50px',        
  padding: '10px 30px',       
  display: 'flex', 
  gap: 12, 
  flexWrap: 'wrap',  
  backgroundColor: 'white'   
},
  catItem: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, cursor: 'pointer', padding: '12px 16px', borderRadius: 12, transition: 'background 0.2s', minWidth: 80 },
  catItemOn: { background: '#FDE8DC' },
  catIconWrap: { width: 56, height: 56, borderRadius: '50%', background: 'white', border: '1.5px solid #F0D5C8', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' },
  catIconWrapOn: { background: '#C84B11', border: '1.5px solid #C84B11' },
  catName: { fontSize: 13, color: '#1A0A00', fontWeight: 500 },

  prodGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 },

  whySection: { maxWidth: 1200, margin: '48px auto 0', padding: '0 24px', display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 16 },
  whyCard: { background: 'white', borderRadius: 14, padding: '24px 20px', textAlign: 'center', boxShadow: '0 2px 8px rgba(200,75,17,0.06)' },
  whyIcon: { width: 48, height: 48, borderRadius: '50%', background: '#FDE8DC', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' },
  whyTitle: { fontWeight: 700, fontSize: 15, color: '#1A0A00', marginBottom: 6 },
  whyDesc: { fontSize: 13, color: '#7A4A2A', lineHeight: 1.5 },

  newsletter: { maxWidth: 1200, margin: '48px auto 0', padding: '48px 24px', background: '#FDE8DC', borderRadius: 20, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  nlIcon: { width: 60, height: 60, borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  nlTitle: { fontSize: 24, fontWeight: 800, color: '#1A0A00', marginBottom: 8 },
  nlDesc: { fontSize: 14, color: '#7A4A2A', marginBottom: 24, maxWidth: 480, lineHeight: 1.7 },
  nlForm: { display: 'flex', gap: 12 },
  nlInput: { padding: '12px 20px', borderRadius: 8, border: '1px solid #F0D5C8', fontSize: 14, width: 280, outline: 'none', background: 'white' },
  nlBtn: { background: '#1A0A00', color: 'white', border: 'none', padding: '12px 24px', borderRadius: 8, fontWeight: 600, fontSize: 14, cursor: 'pointer' },
};
