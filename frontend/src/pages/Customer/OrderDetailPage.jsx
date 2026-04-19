import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  FiArrowLeft, FiMapPin, FiPhone, FiUser,
  FiClock, FiPackage, FiTruck, FiCheckCircle,
  FiXCircle, FiShoppingBag, FiTag, FiMessageSquare,
  FiRefreshCw
} from 'react-icons/fi';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import orderService from '../../services/orderService';
import cartService from '../../services/cartService';

const STATUS_STEPS = [
  { key: 'pending',    Icon: FiClock,       label: 'Chờ duyệt' },
  { key: 'confirmed',  Icon: FiPackage,     label: 'Đang chuẩn bị' },
  { key: 'delivering', Icon: FiTruck,       label: 'Đang giao' },
  { key: 'completed',  Icon: FiCheckCircle, label: 'Hoàn thành' },
];

const STATUS_ORDER = ['pending', 'confirmed', 'delivering', 'completed'];

const STATUS_CFG = {
  pending:    { bg: '#FEF3C7', color: '#92400E', label: 'Chờ duyệt' },
  confirmed:  { bg: '#DBEAFE', color: '#1E40AF', label: 'Đang chuẩn bị' },
  delivering: { bg: '#E0E7FF', color: '#3730A3', label: 'Đang giao' },
  completed:  { bg: '#D1FAE5', color: '#065F46', label: 'Hoàn thành' },
  cancelled:  { bg: '#FEE2E2', color: '#991B1B', label: 'Đã huỷ' },
};

export default function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reordering, setReordering] = useState(false);

  useEffect(() => {
    orderService.getOrderById(id)
      .then(res => setOrder(res.data.order))
      .catch(() => navigate('/orders'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleReorder = async () => {
    setReordering(true);
    try {
      for (const item of order.items) {
        try { await cartService.addToCart(item.product_id, item.quantity); } catch {}
      }
      navigate('/cart');
    } finally { setReordering(false); }
  };

  if (loading) return <div><Navbar /><div style={{ textAlign: 'center', padding: 80, color: '#7A4A2A' }}>Đang tải...</div></div>;
  if (!order) return null;

  const cfg = STATUS_CFG[order.status] || STATUS_CFG.pending;
  const currentStep = STATUS_ORDER.indexOf(order.status);
  const isCancelled = order.status === 'cancelled';

  return (
    <div>
      <Navbar />
      <div style={S.page}>
        {/* Back */}
        <button style={S.backBtn} onClick={() => navigate('/orders')}>
          <FiArrowLeft size={14} /> Quay lại lịch sử đơn hàng
        </button>

        {/* Header */}
        <div style={S.header}>
          <div>
            <h1 style={S.title}>Chi tiết đơn hàng</h1>
            <p style={S.orderId}>Mã đơn: #ATV-{String(order.id).padStart(4,'0')}</p>
            <p style={S.orderDate}><FiClock size={12}/> {new Date(order.created_at).toLocaleString('vi-VN')}</p>
          </div>
          <div style={{ ...S.statusBadge, background: cfg.bg, color: cfg.color }}>
            {cfg.label}
          </div>
        </div>

        {/* Progress steps (chỉ hiện khi không bị huỷ) */}
        {!isCancelled && (
          <div style={S.progress}>
            {STATUS_STEPS.map(({ key, Icon, label }, idx) => {
              const done = idx <= currentStep;
              const active = idx === currentStep;
              return (
                <div key={key} style={S.step}>
                  <div style={{ ...S.stepIcon, ...(done ? S.stepIconDone : {}), ...(active ? S.stepIconActive : {}) }}>
                    <Icon size={18} color={done ? 'white' : '#B08070'} />
                  </div>
                  <div style={{ ...S.stepLabel, ...(done ? S.stepLabelDone : {}) }}>{label}</div>
                  {idx < STATUS_STEPS.length - 1 && (
                    <div style={{ ...S.stepLine, ...(idx < currentStep ? S.stepLineDone : {}) }} />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {isCancelled && (
          <div style={S.cancelledBanner}>
            <FiXCircle size={16} color="#991B1B" />
            Đơn hàng này đã bị huỷ
          </div>
        )}

        <div style={S.layout}>
          {/* Left */}
          <div style={S.left}>
            {/* Danh sách món */}
            <div style={S.card}>
              <h2 style={S.cardTitle}><FiShoppingBag size={16} color="#C84B11"/> Các món đã đặt</h2>
              {order.items.map(item => (
                <div key={item.id} style={S.item}>
                  <div style={S.itemImg}>
                    {item.image_url
                      ? <img src={item.image_url} alt={item.name} style={{ width:'100%',height:'100%',objectFit:'cover',borderRadius:8 }}/>
                      : <span style={{ fontSize: 24 }}>🍜</span>
                    }
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={S.itemName}>{item.name}</div>
                    <div style={S.itemQty}>x{item.quantity} × {Number(item.unit_price).toLocaleString('vi-VN')}đ</div>
                  </div>
                  <div style={S.itemSubtotal}>{Number(item.subtotal).toLocaleString('vi-VN')}đ</div>
                </div>
              ))}
            </div>

            {/* Địa chỉ & người nhận */}
            <div style={S.card}>
              <h2 style={S.cardTitle}><FiMapPin size={16} color="#C84B11"/> Thông tin giao hàng</h2>
              <div style={S.infoGrid}>
                <div style={S.infoItem}>
                  <FiUser size={14} color="#7A4A2A"/>
                  <div><div style={S.infoLabel}>Người nhận</div><div style={S.infoVal}>{order.receiver_name}</div></div>
                </div>
                <div style={S.infoItem}>
                  <FiPhone size={14} color="#7A4A2A"/>
                  <div><div style={S.infoLabel}>Số điện thoại</div><div style={S.infoVal}>{order.receiver_phone}</div></div>
                </div>
                <div style={{ ...S.infoItem, gridColumn: '1/-1' }}>
                  <FiMapPin size={14} color="#7A4A2A"/>
                  <div><div style={S.infoLabel}>Địa chỉ giao hàng</div><div style={S.infoVal}>{order.delivery_address}</div></div>
                </div>
                {order.note && (
                  <div style={{ ...S.infoItem, gridColumn: '1/-1' }}>
                    <FiMessageSquare size={14} color="#7A4A2A"/>
                    <div><div style={S.infoLabel}>Ghi chú</div><div style={S.infoVal}>{order.note}</div></div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right — summary */}
          <div style={S.right}>
            <div style={S.summaryCard}>
              <h2 style={S.cardTitle}>Tóm tắt thanh toán</h2>
              <div style={S.sumRow}><span>Tạm tính</span><span>{(Number(order.total_amount) + Number(order.discount_amount||0) - 20000).toLocaleString('vi-VN')}đ</span></div>
              <div style={S.sumRow}><span>Phí vận chuyển</span><span>20.000đ</span></div>
              {order.discount_amount > 0 && (
                <div style={{ ...S.sumRow, color: '#059669' }}>
                  <span><FiTag size={12}/> Giảm giá {order.coupon_code && `(${order.coupon_code})`}</span>
                  <span>-{Number(order.discount_amount).toLocaleString('vi-VN')}đ</span>
                </div>
              )}
              <div style={S.divider}/>
              <div style={S.sumTotal}><span>Tổng cộng</span><span style={{color:'#C84B11'}}>{Number(order.total_amount).toLocaleString('vi-VN')}đ</span></div>

              {order.status === 'completed' && (
                <button style={S.reorderBtn} onClick={handleReorder} disabled={reordering}>
                  {reordering ? <><FiRefreshCw size={14}/> Đang thêm...</> : <><FiRefreshCw size={14}/> Đặt lại đơn này</>}
                </button>
              )}
              <button style={S.backOrderBtn} onClick={() => navigate('/orders')}>
                <FiArrowLeft size={14}/> Xem tất cả đơn hàng
              </button>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

const S = {
  page:{maxWidth:1200,margin:'0 auto',padding:'32px 24px'},
  backBtn:{display:'inline-flex',alignItems:'center',gap:6,background:'none',border:'none',color:'#7A4A2A',fontSize:13,cursor:'pointer',marginBottom:20,fontFamily:'inherit'},
  header:{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:28},
  title:{fontSize:26,fontWeight:800,color:'#1A0A00',marginBottom:4},
  orderId:{fontSize:14,fontWeight:600,color:'#C84B11',marginBottom:3},
  orderDate:{display:'flex',alignItems:'center',gap:5,fontSize:13,color:'#7A4A2A'},
  statusBadge:{padding:'8px 20px',borderRadius:24,fontSize:14,fontWeight:700},
  progress:{display:'flex',alignItems:'flex-start',justifyContent:'center',gap:0,marginBottom:32,background:'white',borderRadius:16,padding:'24px',boxShadow:'0 2px 8px rgba(0,0,0,0.04)'},
  step:{display:'flex',flexDirection:'column',alignItems:'center',gap:8,flex:1,position:'relative'},
  stepIcon:{width:44,height:44,borderRadius:'50%',background:'#F0D5C8',display:'flex',alignItems:'center',justifyContent:'center',zIndex:1,position:'relative'},
  stepIconDone:{background:'#059669'},
  stepIconActive:{background:'#C84B11',boxShadow:'0 0 0 4px #FDE8DC'},
  stepLabel:{fontSize:12,color:'#B08070',textAlign:'center',maxWidth:80},
  stepLabelDone:{color:'#1A0A00',fontWeight:600},
  stepLine:{position:'absolute',top:22,left:'calc(50% + 22px)',width:'calc(100% - 44px)',height:2,background:'#F0D5C8',zIndex:0},
  stepLineDone:{background:'#059669'},
  cancelledBanner:{display:'flex',alignItems:'center',gap:8,background:'#FEE2E2',color:'#991B1B',padding:'14px 20px',borderRadius:10,marginBottom:24,fontWeight:500},
  layout:{display:'grid',gridTemplateColumns:'1fr 320px',gap:24},
  left:{display:'flex',flexDirection:'column',gap:16},
  card:{background:'white',borderRadius:16,padding:'22px',boxShadow:'0 2px 8px rgba(0,0,0,0.04)'},
  cardTitle:{display:'flex',alignItems:'center',gap:8,fontSize:16,fontWeight:700,color:'#1A0A00',marginBottom:16},
  item:{display:'flex',alignItems:'center',gap:14,padding:'12px 0',borderBottom:'1px solid #F9F0EB'},
  itemImg:{width:56,height:56,borderRadius:10,background:'#FFF5F0',flexShrink:0,overflow:'hidden',display:'flex',alignItems:'center',justifyContent:'center'},
  itemName:{fontWeight:600,fontSize:14,color:'#1A0A00',marginBottom:3},
  itemQty:{fontSize:12,color:'#7A4A2A'},
  itemSubtotal:{fontWeight:700,fontSize:15,color:'#C84B11',minWidth:90,textAlign:'right'},
  infoGrid:{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14},
  infoItem:{display:'flex',alignItems:'flex-start',gap:10},
  infoLabel:{fontSize:11,color:'#7A4A2A',marginBottom:2},
  infoVal:{fontSize:14,fontWeight:500,color:'#1A0A00'},
  right:{},
  summaryCard:{background:'#FFF5F0',borderRadius:16,padding:'22px',border:'1px solid #F0D5C8',position:'sticky',top:80},
  sumRow:{display:'flex',justifyContent:'space-between',fontSize:13,color:'#7A4A2A',marginBottom:10,alignItems:'center',gap:8},
  divider:{height:1,background:'#F0D5C8',margin:'12px 0'},
  sumTotal:{display:'flex',justifyContent:'space-between',fontSize:18,fontWeight:800,marginBottom:20},
  reorderBtn:{width:'100%',background:'#C84B11',color:'white',border:'none',padding:'12px',borderRadius:10,fontWeight:700,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',gap:6,marginBottom:10,fontSize:14},
  backOrderBtn:{width:'100%',background:'none',color:'#7A4A2A',border:'1.5px solid #F0D5C8',padding:'11px',borderRadius:10,fontWeight:600,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',gap:6,fontSize:13},
};
