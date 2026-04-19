import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiTag, FiCheck, FiClock, FiGift, FiPercent,
  FiDollarSign, FiAlertCircle, FiShoppingBag
} from 'react-icons/fi';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/axios';

function CouponCard({ coupon, onCollect }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [collected, setCollected] = useState(!!coupon.collected);

  const isPercent = coupon.discount_type === 'percent';
  const isExpiringSoon = coupon.expires_at &&
    (new Date(coupon.expires_at) - new Date()) < 3 * 24 * 60 * 60 * 1000;
  const daysLeft = coupon.expires_at
    ? Math.ceil((new Date(coupon.expires_at) - new Date()) / (1000 * 60 * 60 * 24))
    : null;

  const handleCollect = async () => {
    if (!user) { navigate('/login'); return; }
    if (collected || loading) return;
    setLoading(true);
    try {
      await api.post('/coupons/collect', { coupon_id: coupon.id });
      setCollected(true);
      if (onCollect) onCollect(coupon.id);
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ ...C.card, ...(collected ? C.cardCollected : {}) }}>
      {/* Left accent */}
      <div style={{ ...C.accent, ...(isPercent ? C.accentPercent : C.accentFixed) }}>
        {isPercent
          ? <><FiPercent size={20} color="white"/><div style={C.accentVal}>{coupon.discount_value}%</div></>
          : <><FiDollarSign size={20} color="white"/><div style={C.accentVal}>{(coupon.discount_value/1000).toFixed(0)}K</div></>
        }
      </div>

      {/* Dashed separator */}
      <div style={C.sep}>
        <div style={C.hole1}/><div style={C.dash}/><div style={C.hole2}/>
      </div>

      {/* Right content */}
      <div style={C.content}>
        <div style={C.top}>
          <div>
            <div style={C.code}>{coupon.code}</div>
            <div style={C.desc}>{coupon.description || (isPercent ? `Giảm ${coupon.discount_value}%` : `Giảm ${Number(coupon.discount_value).toLocaleString('vi-VN')}đ`)}</div>
            {coupon.min_order > 0 && (
              <div style={C.minOrder}>Đơn tối thiểu: {Number(coupon.min_order).toLocaleString('vi-VN')}đ</div>
            )}
          </div>
          {isExpiringSoon && daysLeft !== null && (
            <div style={C.expiring}><FiClock size={11}/> Còn {daysLeft} ngày</div>
          )}
        </div>

        <div style={C.bottom}>
          <div style={C.meta}>
            {coupon.expires_at
              ? <span style={C.expiry}><FiClock size={11}/> HSD: {new Date(coupon.expires_at).toLocaleDateString('vi-VN')}</span>
              : <span style={C.expiry}>Không giới hạn thời gian</span>
            }
            {coupon.max_uses && (
              <span style={C.uses}>Còn {coupon.max_uses - coupon.used_count} lượt</span>
            )}
          </div>
          <button
            style={{ ...C.btn, ...(collected ? C.btnCollected : {}) }}
            onClick={handleCollect}
            disabled={collected || loading}
          >
            {collected
              ? <><FiCheck size={13}/> Đã nhận</>
              : loading ? 'Đang nhận...' : <><FiGift size={13}/> Nhận ngay</>
            }
          </button>
        </div>
      </div>
    </div>
  );
}

const C = {
  card:{display:'flex',background:'white',borderRadius:14,overflow:'hidden',boxShadow:'0 2px 12px rgba(200,75,17,0.07)',border:'1px solid #F0D5C8',transition:'transform 0.2s',marginBottom:0},
  cardCollected:{opacity:0.75,background:'#FAFAFA'},
  accent:{width:90,flexShrink:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:4,padding:'16px 8px'},
  accentPercent:{background:'linear-gradient(135deg,#C84B11,#E8601C)'},
  accentFixed:{background:'linear-gradient(135deg,#7C3AED,#A78BFA)'},
  accentVal:{fontSize:13,fontWeight:900,color:'white',lineHeight:1},
  sep:{width:20,flexShrink:0,display:'flex',flexDirection:'column',alignItems:'center',position:'relative',background:'#FFF5F0'},
  hole1:{width:16,height:16,borderRadius:'50%',background:'#FFF5F0',border:'1px solid #F0D5C8',marginTop:-8,flexShrink:0},
  dash:{flex:1,borderLeft:'2px dashed #F0D5C8',margin:'4px 0'},
  hole2:{width:16,height:16,borderRadius:'50%',background:'#FFF5F0',border:'1px solid #F0D5C8',marginBottom:-8,flexShrink:0},
  content:{flex:1,padding:'14px 16px',display:'flex',flexDirection:'column',gap:10},
  top:{display:'flex',justifyContent:'space-between',alignItems:'flex-start',gap:8},
  code:{fontFamily:'monospace',fontWeight:800,fontSize:16,color:'#1A0A00',letterSpacing:1,marginBottom:3},
  desc:{fontSize:13,color:'#7A4A2A',lineHeight:1.4},
  minOrder:{fontSize:11,color:'#B08070',marginTop:3},
  expiring:{display:'inline-flex',alignItems:'center',gap:4,background:'#FEF3C7',color:'#92400E',fontSize:11,fontWeight:600,padding:'3px 8px',borderRadius:20,whiteSpace:'nowrap'},
  bottom:{display:'flex',justifyContent:'space-between',alignItems:'center'},
  meta:{display:'flex',flexDirection:'column',gap:3},
  expiry:{display:'flex',alignItems:'center',gap:4,fontSize:11,color:'#7A4A2A'},
  uses:{fontSize:11,color:'#C84B11',fontWeight:500},
  btn:{display:'inline-flex',alignItems:'center',gap:5,background:'#C84B11',color:'white',border:'none',padding:'8px 16px',borderRadius:8,fontWeight:700,cursor:'pointer',fontSize:13,transition:'all 0.2s'},
  btnCollected:{background:'#D1FAE5',color:'#065F46',cursor:'default'},
};

export default function CouponStorePage() {
  const [coupons, setCoupons] = useState([]);
  const [myCoupons, setMyCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('all');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/coupons').then(r => setCoupons(r.data.coupons)).finally(() => setLoading(false));
    if (user) api.get('/coupons/my').then(r => setMyCoupons(r.data.coupons));
  }, [user]);

  const display = tab === 'my' ? myCoupons : coupons;

  return (
    <div>
      <Navbar />
      <div style={S.page}>
        {/* Header */}
        <div style={S.header}>
          <div>
            <h1 style={S.title}><FiTag size={26} color="#C84B11"/> Kho phiếu giảm giá</h1>
            <p style={S.subtitle}>Nhận phiếu giảm giá và sử dụng khi đặt hàng để tiết kiệm hơn!</p>
          </div>
          <button style={S.shopBtn} onClick={() => navigate('/products')}>
            <FiShoppingBag size={14}/> Đặt hàng ngay
          </button>
        </div>

        {/* Tabs */}
        <div style={S.tabs}>
          <button style={{ ...S.tab, ...(tab==='all' ? S.tabOn : {}) }} onClick={() => setTab('all')}>
            Tất cả phiếu ({coupons.length})
          </button>
          {user && (
            <button style={{ ...S.tab, ...(tab==='my' ? S.tabOn : {}) }} onClick={() => setTab('my')}>
              Phiếu của tôi ({myCoupons.length})
            </button>
          )}
        </div>

        {loading ? (
          <div style={S.loading}>Đang tải...</div>
        ) : display.length === 0 ? (
          <div style={S.empty}>
            <FiTag size={40} color="#F0D5C8"/>
            <p>{tab === 'my' ? 'Bạn chưa nhận phiếu nào.' : 'Chưa có phiếu giảm giá nào.'}</p>
            {tab === 'my' && <button style={S.switchBtn} onClick={() => setTab('all')}>Xem tất cả phiếu</button>}
          </div>
        ) : (
          <div style={S.grid}>
            {display.map(c => (
              <CouponCard key={c.id} coupon={c} onCollect={id => {
                setCoupons(prev => prev.map(cp => cp.id===id ? {...cp, collected:1} : cp));
                api.get('/coupons/my').then(r => setMyCoupons(r.data.coupons));
              }}/>
            ))}
          </div>
        )}

        {/* Hướng dẫn */}
        <div style={S.guide}>
          <h2 style={S.guideTitle}>Cách sử dụng phiếu giảm giá</h2>
          <div style={S.guideGrid}>
            {[
              { step:'1', title:'Nhận phiếu', desc:'Bấm "Nhận ngay" để lưu phiếu vào kho của bạn' },
              { step:'2', title:'Đặt hàng', desc:'Thêm món vào giỏ và tiến hành thanh toán' },
              { step:'3', title:'Nhập mã', desc:'Tại trang thanh toán, nhập mã code của phiếu' },
              { step:'4', title:'Tiết kiệm', desc:'Giá trị giảm sẽ được trừ ngay khỏi đơn hàng' },
            ].map(({ step, title, desc }) => (
              <div key={step} style={S.guideStep}>
                <div style={S.guideNum}>{step}</div>
                <div style={S.guideStepTitle}>{title}</div>
                <div style={S.guideStepDesc}>{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

const S = {
  page:{maxWidth:1200,margin:'0 auto',padding:'40px 24px'},
  header:{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:28},
  title:{display:'flex',alignItems:'center',gap:10,fontSize:28,fontWeight:800,color:'#1A0A00',marginBottom:6},
  subtitle:{fontSize:14,color:'#7A4A2A',lineHeight:1.6},
  shopBtn:{display:'inline-flex',alignItems:'center',gap:6,background:'#C84B11',color:'white',border:'none',padding:'10px 20px',borderRadius:10,fontWeight:600,cursor:'pointer',fontSize:13},
  tabs:{display:'flex',gap:8,marginBottom:24},
  tab:{padding:'9px 22px',borderRadius:24,border:'1.5px solid #F0D5C8',background:'white',fontSize:14,cursor:'pointer',fontWeight:500,color:'#7A4A2A'},
  tabOn:{background:'#C84B11',color:'white',border:'1.5px solid #C84B11'},
  loading:{textAlign:'center',padding:60,color:'#7A4A2A'},
  empty:{textAlign:'center',padding:'60px 0',display:'flex',flexDirection:'column',alignItems:'center',gap:12,color:'#7A4A2A'},
  switchBtn:{background:'none',border:'1.5px solid #C84B11',color:'#C84B11',padding:'8px 20px',borderRadius:8,cursor:'pointer',fontWeight:600},
  grid:{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:16,marginBottom:48},
  guide:{background:'#FFF5F0',borderRadius:20,padding:'32px',marginTop:16},
  guideTitle:{fontSize:18,fontWeight:700,color:'#1A0A00',marginBottom:20,textAlign:'center'},
  guideGrid:{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:20},
  guideStep:{textAlign:'center'},
  guideNum:{width:40,height:40,borderRadius:'50%',background:'#C84B11',color:'white',fontWeight:800,fontSize:18,display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 10px'},
  guideStepTitle:{fontWeight:700,fontSize:14,color:'#1A0A00',marginBottom:6},
  guideStepDesc:{fontSize:13,color:'#7A4A2A',lineHeight:1.5},
};
