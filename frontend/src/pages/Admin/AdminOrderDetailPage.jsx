import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  FiArrowLeft, FiMapPin, FiPhone, FiUser,
  FiClock, FiPackage, FiTruck, FiCheckCircle,
  FiXCircle, FiShoppingBag, FiTag, FiChevronDown
} from 'react-icons/fi';
import api from '../../services/axios';

const STATUS_CFG = {
  pending:    { bg:'#FEF3C7',color:'#92400E',label:'Chờ duyệt' },
  confirmed:  { bg:'#DBEAFE',color:'#1E40AF',label:'Đang chuẩn bị' },
  delivering: { bg:'#E0E7FF',color:'#3730A3',label:'Đang giao' },
  completed:  { bg:'#D1FAE5',color:'#065F46',label:'Hoàn thành' },
  cancelled:  { bg:'#FEE2E2',color:'#991B1B',label:'Đã huỷ' },
};

const NEXT = { pending:'confirmed', confirmed:'delivering', delivering:'completed' };
const ALL_STATUSES = ['pending','confirmed','delivering','completed','cancelled'];

export default function AdminOrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const fetchOrder = () => {
    api.get(`/admin/orders/${id}`)
      .then(res => setOrder(res.data.order))
      .catch(() => navigate('/admin/orders'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrder(); }, [id]);

  const handleUpdateStatus = async (newStatus) => {
    setUpdating(true);
    try {
      await api.put(`/admin/orders/${id}/status`, { status: newStatus });
      fetchOrder();
    } finally { setUpdating(false); }
  };

  if (loading) return <div style={{ textAlign:'center', padding: 80, color:'#7A4A2A' }}>Đang tải...</div>;
  if (!order) return null;

  const cfg = STATUS_CFG[order.status] || STATUS_CFG.pending;

  return (
    <div style={S.page}>
      <button style={S.backBtn} onClick={() => navigate('/admin/orders')}>
        <FiArrowLeft size={14}/> Quay lại danh sách đơn hàng
      </button>

      <div style={S.header}>
        <div>
          <h1 style={S.title}>Chi tiết đơn hàng</h1>
          <p style={S.orderId}>#ATV-{String(order.id).padStart(4,'0')}</p>
          <p style={S.date}><FiClock size={12}/> {new Date(order.created_at).toLocaleString('vi-VN')}</p>
        </div>
        <div style={S.headerRight}>
          <div style={{ ...S.badge, background: cfg.bg, color: cfg.color }}>{cfg.label}</div>
          {/* Cập nhật trạng thái dropdown */}
          <div style={S.statusControl}>
            <select
              style={S.statusSelect}
              value={order.status}
              onChange={e => handleUpdateStatus(e.target.value)}
              disabled={updating || order.status === 'completed' || order.status === 'cancelled'}
            >
              {ALL_STATUSES.map(s => (
                <option key={s} value={s}>{STATUS_CFG[s].label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div style={S.layout}>
        <div style={S.left}>
          {/* Món đã đặt */}
          <div style={S.card}>
            <h2 style={S.cardTitle}><FiShoppingBag size={16} color="#C84B11"/> Các món đã đặt</h2>
            {order.items?.map(item => (
              <div key={item.id} style={S.item}>
                <div style={S.itemImg}>
                  {item.image_url
                    ? <img src={item.image_url} alt={item.name} style={{width:'100%',height:'100%',objectFit:'cover',borderRadius:8}}/>
                    : <span style={{fontSize:22}}>🍜</span>
                  }
                </div>
                <div style={{ flex:1 }}>
                  <div style={S.itemName}>{item.name}</div>
                  <div style={S.itemQty}>x{item.quantity} × {Number(item.unit_price).toLocaleString('vi-VN')}đ</div>
                </div>
                <div style={S.itemSub}>{Number(item.subtotal).toLocaleString('vi-VN')}đ</div>
              </div>
            ))}
          </div>

          {/* Khách hàng */}
          <div style={S.card}>
            <h2 style={S.cardTitle}><FiUser size={16} color="#C84B11"/> Thông tin khách hàng</h2>
            <div style={S.infoGrid}>
              <div style={S.infoItem}><FiUser size={13} color="#7A4A2A"/><div><div style={S.iLbl}>Người đặt</div><div style={S.iVal}>{order.full_name}</div></div></div>
              <div style={S.infoItem}><FiPhone size={13} color="#7A4A2A"/><div><div style={S.iLbl}>Điện thoại</div><div style={S.iVal}>{order.phone || order.receiver_phone}</div></div></div>
              <div style={S.infoItem}><FiUser size={13} color="#7A4A2A"/><div><div style={S.iLbl}>Người nhận</div><div style={S.iVal}>{order.receiver_name}</div></div></div>
              <div style={S.infoItem}><FiPhone size={13} color="#7A4A2A"/><div><div style={S.iLbl}>SĐT người nhận</div><div style={S.iVal}>{order.receiver_phone}</div></div></div>
              <div style={{...S.infoItem,gridColumn:'1/-1'}}><FiMapPin size={13} color="#7A4A2A"/><div><div style={S.iLbl}>Địa chỉ giao hàng</div><div style={S.iVal}>{order.delivery_address}</div></div></div>
            </div>
          </div>
        </div>

        <div style={S.right}>
          <div style={S.summaryCard}>
            <h2 style={S.cardTitle}>Thanh toán</h2>
            <div style={S.sumRow}><span>Tạm tính</span><span>{(Number(order.total_amount) + Number(order.discount_amount||0) - 20000).toLocaleString('vi-VN')}đ</span></div>
            <div style={S.sumRow}><span>Phí ship</span><span>20.000đ</span></div>
            {order.discount_amount > 0 && (
              <div style={{...S.sumRow,color:'#059669'}}>
                <span><FiTag size={12}/> {order.coupon_code}</span>
                <span>-{Number(order.discount_amount).toLocaleString('vi-VN')}đ</span>
              </div>
            )}
            <div style={S.divider}/>
            <div style={S.sumTotal}><span>Tổng cộng</span><span style={{color:'#C84B11'}}>{Number(order.total_amount).toLocaleString('vi-VN')}đ</span></div>

            {/* Nhanh cập nhật trạng thái */}
            {NEXT[order.status] && (
              <button style={S.nextBtn} onClick={() => handleUpdateStatus(NEXT[order.status])} disabled={updating}>
                {updating ? 'Đang cập nhật...' : `Chuyển → ${STATUS_CFG[NEXT[order.status]]?.label}`}
              </button>
            )}
            {order.status === 'pending' && (
              <button style={S.cancelBtn} onClick={() => handleUpdateStatus('cancelled')} disabled={updating}>
                <FiXCircle size={14}/> Huỷ đơn hàng
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const S = {
  page:{padding:'24px 32px',background:'#FAF7F4',minHeight:'100vh'},
  backBtn:{display:'inline-flex',alignItems:'center',gap:6,background:'none',border:'none',color:'#7A4A2A',fontSize:13,cursor:'pointer',marginBottom:20,fontFamily:'inherit'},
  header:{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:24},
  title:{fontSize:24,fontWeight:800,color:'#1A0A00',marginBottom:3},
  orderId:{fontSize:14,fontWeight:600,color:'#C84B11',marginBottom:3},
  date:{display:'flex',alignItems:'center',gap:5,fontSize:12,color:'#7A4A2A'},
  headerRight:{display:'flex',flexDirection:'column',alignItems:'flex-end',gap:10},
  badge:{padding:'6px 16px',borderRadius:20,fontSize:13,fontWeight:700},
  statusControl:{},
  statusSelect:{padding:'8px 14px',borderRadius:8,border:'1.5px solid #F0D5C8',fontSize:13,background:'white',cursor:'pointer',outline:'none'},
  layout:{display:'grid',gridTemplateColumns:'1fr 300px',gap:20},
  left:{display:'flex',flexDirection:'column',gap:16},
  card:{background:'white',borderRadius:16,padding:'20px',boxShadow:'0 2px 8px rgba(0,0,0,0.04)'},
  cardTitle:{display:'flex',alignItems:'center',gap:8,fontSize:15,fontWeight:700,color:'#1A0A00',marginBottom:14},
  item:{display:'flex',alignItems:'center',gap:12,padding:'10px 0',borderBottom:'1px solid #F9F0EB'},
  itemImg:{width:48,height:48,borderRadius:8,background:'#FFF5F0',flexShrink:0,overflow:'hidden',display:'flex',alignItems:'center',justifyContent:'center'},
  itemName:{fontWeight:600,fontSize:13,color:'#1A0A00',marginBottom:2},
  itemQty:{fontSize:12,color:'#7A4A2A'},
  itemSub:{fontWeight:700,fontSize:14,color:'#C84B11',minWidth:90,textAlign:'right'},
  infoGrid:{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12},
  infoItem:{display:'flex',alignItems:'flex-start',gap:8},
  iLbl:{fontSize:11,color:'#7A4A2A',marginBottom:2},
  iVal:{fontSize:13,fontWeight:500,color:'#1A0A00'},
  right:{},
  summaryCard:{background:'#FFF5F0',borderRadius:16,padding:'20px',border:'1px solid #F0D5C8',position:'sticky',top:20},
  sumRow:{display:'flex',justifyContent:'space-between',fontSize:13,color:'#7A4A2A',marginBottom:8,alignItems:'center'},
  divider:{height:1,background:'#F0D5C8',margin:'10px 0'},
  sumTotal:{display:'flex',justifyContent:'space-between',fontSize:17,fontWeight:800,marginBottom:16},
  nextBtn:{width:'100%',background:'#C84B11',color:'white',border:'none',padding:'11px',borderRadius:10,fontWeight:700,cursor:'pointer',marginBottom:8,fontSize:13},
  cancelBtn:{width:'100%',background:'none',color:'#DC2626',border:'1.5px solid #FEE2E2',padding:'10px',borderRadius:10,fontWeight:600,cursor:'pointer',fontSize:13,display:'flex',alignItems:'center',justifyContent:'center',gap:6},
};
