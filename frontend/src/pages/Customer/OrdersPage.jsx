import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  FiPackage, FiClock, FiTruck, FiCheckCircle,
  FiXCircle, FiRefreshCw, FiMapPin, FiMessageSquare,
  FiEye, FiShoppingCart, FiCheck
} from 'react-icons/fi';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import orderService from '../../services/orderService';
import cartService from '../../services/cartService';
import api from '../../services/axios';

const STATUS = {
  pending:    { label: 'Chờ duyệt',   bg: '#FEF3C7', color: '#92400E', dot: '#F59E0B', Icon: FiClock },
  confirmed:  { label: 'Đang chuẩn bị', bg: '#DBEAFE', color: '#1E40AF', dot: '#3B82F6', Icon: FiPackage },
  delivering: { label: 'Đang giao',   bg: '#E0E7FF', color: '#3730A3', dot: '#6366F1', Icon: FiTruck },
  completed:  { label: 'Hoàn thành',  bg: '#D1FAE5', color: '#065F46', dot: '#10B981', Icon: FiCheckCircle },
  cancelled:  { label: 'Đã huỷ',      bg: '#FEE2E2', color: '#991B1B', dot: '#EF4444', Icon: FiXCircle },
};

const TABS = [
  { key: 'all',        label: 'Tất cả' },
  { key: 'processing', label: 'Đang xử lý' },
  { key: 'completed',  label: 'Hoàn thành' },
  { key: 'cancelled',  label: 'Đã huỷ' },
];

export default function OrdersPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [reordering, setReordering] = useState(null);
  const [reordered, setReordered] = useState({});
  const justOrdered = searchParams.get('success') === '1';

  useEffect(() => {
    orderService.getMyOrders()
      .then(res => setOrders(res.data.orders))
      .finally(() => setLoading(false));
  }, []);

  // Shopee-style reorder: lấy order_items rồi add tất cả vào giỏ
  const handleReorder = async (orderId) => {
    setReordering(orderId);
    try {
      const res = await orderService.getOrderById(orderId);
      const items = res.data.order.items;
      for (const item of items) {
        try {
          await cartService.addToCart(item.product_id, item.quantity);
        } catch (e) { /* bỏ qua nếu hết hàng */ }
      }
      setReordered(prev => ({ ...prev, [orderId]: true }));
      setTimeout(() => {
        navigate('/cart');
      }, 800);
    } catch (err) {
      alert('Không thể đặt lại đơn hàng này');
    } finally {
      setReordering(null);
    }
  };

  const filtered = orders.filter(o => {
    if (activeTab === 'all') return true;
    if (activeTab === 'processing') return ['pending','confirmed','delivering'].includes(o.status);
    return o.status === activeTab;
  });

  return (
    <div>
      <Navbar />
      <div style={S.page}>
        {justOrdered && (
          <div style={S.successBanner}>
            <FiCheckCircle size={16} color="#065F46" />
            Đặt hàng thành công! Chúng tôi sẽ xác nhận đơn sớm nhất.
          </div>
        )}

        <h1 style={S.title}>Lịch sử đơn hàng</h1>
        <p style={S.sub}>Xem lại những hành trình vị giác tuyệt vời mà bạn đã từng trải nghiệm cùng Ẩm Thực Việt.</p>

        <div style={S.tabs}>
          {TABS.map(t => (
            <button key={t.key} style={{ ...S.tab, ...(activeTab===t.key?S.tabOn:{}) }} onClick={() => setActiveTab(t.key)}>
              {t.label}
              {t.key !== 'all' && (
                <span style={{ ...S.tabCount, ...(activeTab===t.key?S.tabCountOn:{}) }}>
                  {orders.filter(o => {
                    if (t.key==='processing') return ['pending','confirmed','delivering'].includes(o.status);
                    return o.status===t.key;
                  }).length}
                </span>
              )}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={S.loading}>Đang tải...</div>
        ) : filtered.length === 0 ? (
          <div style={S.empty}>
            <div style={S.emptyIcon}><FiPackage size={40} color="#F0D5C8" /></div>
            <div style={S.emptyTitle}>Chưa có đơn hàng nào</div>
            <p style={S.emptyDesc}>Hãy khám phá thực đơn và đặt món yêu thích!</p>
            <button style={S.shopBtn} onClick={() => navigate('/products')}>
              <FiShoppingCart size={14} /> Đặt món ngay
            </button>
          </div>
        ) : (
          <div style={S.list}>
            {filtered.map(order => {
              const cfg = STATUS[order.status] || STATUS.pending;
              const StatusIcon = cfg.Icon;
              const isCompleted = order.status === 'completed';
              const isProcessing = ['pending','confirmed','delivering'].includes(order.status);
              const isReordered = reordered[order.id];

              return (
                <div key={order.id} style={S.card}>
                  {/* Header */}
                  <div style={S.cardHead}>
                    <div style={S.orderMeta}>
                      <span style={S.orderId}>MÃ ĐƠN: #ATV-{String(order.id).padStart(4,'0')}</span>
                      <span style={S.orderDate}>
                        <FiClock size={12} /> {new Date(order.created_at).toLocaleString('vi-VN')}
                      </span>
                    </div>
                    <div style={{ ...S.statusBadge, background: cfg.bg, color: cfg.color }}>
                      <StatusIcon size={13} />
                      {cfg.label}
                    </div>
                  </div>

                  {/* Body */}
                  <div style={S.cardBody}>
                    <div style={S.infoRow}>
                      <FiMapPin size={13} color="#7A4A2A" />
                      <span style={S.infoText}>Giao tới: {order.delivery_address}</span>
                    </div>
                    {order.note && (
                      <div style={S.infoRow}>
                        <FiMessageSquare size={13} color="#7A4A2A" />
                        <span style={S.infoText}>{order.note}</span>
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  <div style={S.cardFoot}>
                    <div>
                      <div style={S.totalLabel}>Tổng thanh toán</div>
                      <div style={S.totalAmount}>{Number(order.total_amount).toLocaleString('vi-VN')}đ</div>
                    </div>
                    <div style={S.actionBtns}>
                      {/* Đặt lại — kiểu Shopee, hiện với đơn hoàn thành */}
                      {isCompleted && (
                        <button
                          style={{
                            ...S.reorderBtn,
                            ...(isReordered ? S.reorderBtnDone : {}),
                          }}
                          onClick={() => handleReorder(order.id)}
                          disabled={reordering === order.id || isReordered}
                        >
                          {reordering === order.id
                            ? <><FiRefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} /> Đang thêm...</>
                            : isReordered
                              ? <><FiCheck size={14} /> Đã thêm vào giỏ</>
                              : <><FiRefreshCw size={14} /> Đặt lại món này</>
                          }
                        </button>
                      )}

                    
                      {/* Xem chi tiết */}
                      <button style={S.detailBtn} onClick={() => navigate(`/orders/${order.id}`)}>
                        <FiEye size={14} /> Chi tiết
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      <Footer />
    </div>
  );
}

const S = {
  page: { maxWidth: 1200, margin: '0 auto', padding: '40px 24px' },
  successBanner: { display: 'flex', alignItems: 'center', gap: 8, background: '#D1FAE5', color: '#065F46', padding: '14px 20px', borderRadius: 10, marginBottom: 24, fontWeight: 500, fontSize: 14 },
  title: { fontSize: 32, fontWeight: 900, color: '#1A0A00', marginBottom: 6 },
  sub: { fontSize: 14, color: '#7A4A2A', marginBottom: 28, lineHeight: 1.7, maxWidth: 500 },
  tabs: { display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' },
  tab: { display: 'flex', alignItems: 'center', gap: 6, padding: '9px 20px', borderRadius: 32, border: '1.5px solid #F0D5C8', background: 'white', fontSize: 14, cursor: 'pointer', fontWeight: 500, color: '#7A4A2A', transition: 'all 0.15s' },
  tabOn: { background: '#C84B11', color: 'white', border: '1.5px solid #C84B11' },
  tabCount: { background: '#F0D5C8', color: '#7A4A2A', fontSize: 11, fontWeight: 700, padding: '1px 7px', borderRadius: 20 },
  tabCountOn: { background: 'rgba(255,255,255,0.25)', color: 'white' },
  loading: { textAlign: 'center', padding: '80px 0', color: '#7A4A2A' },
  empty: { textAlign: 'center', padding: '80px 0', background: 'white', borderRadius: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' },
  emptyIcon: { width: 80, height: 80, borderRadius: '50%', background: '#FFF5F0', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' },
  emptyTitle: { fontWeight: 700, fontSize: 18, marginBottom: 8, color: '#1A0A00' },
  emptyDesc: { fontSize: 14, color: '#7A4A2A', marginBottom: 20 },
  shopBtn: { display: 'inline-flex', alignItems: 'center', gap: 8, background: '#C84B11', color: 'white', border: 'none', padding: '12px 28px', borderRadius: 8, fontWeight: 600, cursor: 'pointer' },
  list: { display: 'flex', flexDirection: 'column', gap: 16 },
  card: { background: 'white', borderRadius: 16, border: '1px solid #F0D5C8', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' },
  cardHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid #F9F0EB', background: '#FFFAF8' },
  orderMeta: { display: 'flex', alignItems: 'center', gap: 16 },
  orderId: { fontSize: 13, fontWeight: 700, color: '#C84B11' },
  orderDate: { display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#7A4A2A' },
  statusBadge: { display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600 },
  cardBody: { padding: '14px 20px', display: 'flex', flexDirection: 'column', gap: 8 },
  infoRow: { display: 'flex', alignItems: 'flex-start', gap: 8 },
  infoText: { fontSize: 13, color: '#7A4A2A', lineHeight: 1.5 },
  cardFoot: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 20px', borderTop: '1px solid #F9F0EB' },
  totalLabel: { fontSize: 12, color: '#7A4A2A', marginBottom: 2 },
  totalAmount: { fontSize: 22, fontWeight: 800, color: '#C84B11' },
  actionBtns: { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' },
  reorderBtn: { display: 'flex', alignItems: 'center', gap: 6, background: '#C84B11', color: 'white', border: 'none', padding: '9px 18px', borderRadius: 8, fontWeight: 600, cursor: 'pointer', fontSize: 13, transition: 'all 0.2s' },
  reorderBtnDone: { background: '#059669', cursor: 'default' },
  trackBtn: { display: 'flex', alignItems: 'center', gap: 6, background: '#FFF5F0', color: '#C84B11', border: '1.5px solid #C84B11', padding: '9px 16px', borderRadius: 8, fontWeight: 600, cursor: 'pointer', fontSize: 13 },
  detailBtn: { display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: '1.5px solid #F0D5C8', color: '#7A4A2A', padding: '9px 16px', borderRadius: 8, fontWeight: 600, cursor: 'pointer', fontSize: 13 },
};
