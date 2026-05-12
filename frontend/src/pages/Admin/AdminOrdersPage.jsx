import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiSearch, FiChevronLeft, FiChevronRight,
  FiCheck, FiTruck, FiXCircle,
  FiCheckCircle, FiClock, FiPrinter, FiPlus,
  FiGrid, FiShoppingBag, FiMenu,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/axios';
const TABS = [
  { key: 'all',       label: 'Tất cả' },
  { key: 'pending',   label: 'Chờ duyệt' },
  { key: 'confirmed', label: 'Đang chuẩn bị' },
  { key: 'delivering',label: 'Đang giao' },
  { key: 'completed', label: 'Hoàn thành' },
  { key: 'cancelled', label: 'Đã huỷ' },
];

const STATUS_CONFIG = {
  pending:    { label: 'Chờ duyệt',     bg: '#FEF3C7', color: '#92400E', icon: FiClock },
  confirmed:  { label: 'Đang chuẩn bị', bg: '#DBEAFE', color: '#1E40AF', icon: FiCheck },
  delivering: { label: 'Đang giao',     bg: '#E0E7FF', color: '#3730A3', icon: FiTruck },
  completed:  { label: 'Hoàn thành',    bg: '#D1FAE5', color: '#065F46', icon: FiCheckCircle },
  cancelled:  { label: 'Đã huỷ',        bg: '#FEE2E2', color: '#991B1B', icon: FiXCircle },
};

const NEXT_STATUS = {
  pending: 'confirmed',
  confirmed: 'delivering',
  delivering: 'completed',
};

function AdminSidebar() {
  const location = window.location.pathname;
  const { user } = useAuth();
  const navigate = useNavigate();
  const links = [
    { path: '/admin',          label: 'Bảng điều khiển', icon: <FiGrid size={16} /> },
    { path: '/admin/orders',   label: 'Quản lý đơn hàng', icon: <FiShoppingBag size={16} /> },
    { path: '/admin/products', label: 'Quản lý thực đơn', icon: <FiMenu size={16} /> },
  ];
  return (
    <aside style={SS.sidebar}>
      <div style={SS.logo}>
        <div style={SS.logoTitle}>Ẩm Thực Việt</div>
        <div style={SS.logoSub}>Hệ thống quản trị</div>
      </div>
      <div style={SS.userInfo}>
        <div style={SS.userAvatar}>{user?.full_name?.charAt(0)}</div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600 }}>Quản trị viên</div>
          <div style={{ fontSize: 11, color: '#7A4A2A' }}>{user?.full_name}</div>
        </div>
      </div>
      <nav style={SS.nav}>
        {links.map(l => (
          <Link key={l.path} to={l.path} style={{ ...SS.navItem, ...(location === l.path ? SS.navItemActive : {}) }}>
            {l.icon} {l.label}
          </Link>
        ))}
      </nav>
      <div style={SS.sideBottom}>
        {/* Navigate sang products page — FAB ở đó sẽ mở modal */}
        <button style={SS.addBtn} onClick={() => navigate('/admin/products')}>
          <FiPlus size={14} /> Thêm món mới
        </button>
      </div>
    </aside>
  );
}

const SS = {
  sidebar: { width: 220, background: '#FFF5F0', borderRight: '1px solid #F0D5C8', minHeight: '100vh', display: 'flex', flexDirection: 'column', flexShrink: 0 },
  logo: { padding: '24px 20px 16px', borderBottom: '1px solid #F0D5C8' },
  logoTitle: { fontSize: 18, fontWeight: 700, color: '#C84B11' },
  logoSub: { fontSize: 11, color: '#7A4A2A', marginTop: 2 },
  userInfo: { display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px', borderBottom: '1px solid #F0D5C8' },
  userAvatar: { width: 36, height: 36, borderRadius: '50%', background: '#C84B11', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 16 },
  nav: { flex: 1, padding: '12px 10px', display: 'flex', flexDirection: 'column', gap: 3 },
  navItem: { display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 10, fontSize: 13, color: '#7A4A2A', fontWeight: 500, textDecoration: 'none' },
  navItemActive: { background: '#FDE8DC', color: '#C84B11', fontWeight: 700, borderRight: '3px solid #C84B11' },
  sideBottom: { padding: '16px 12px', borderTop: '1px solid #F0D5C8' },
  addBtn: { width: '100%', background: '#C84B11', color: 'white', border: 'none', padding: '10px', borderRadius: 10, fontWeight: 600, cursor: 'pointer', fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 },
};

export default function AdminOrdersPage() {
    const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [updating, setUpdating] = useState(null);
  const [page, setPage] = useState(1);
  const perPage = 10;

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = activeTab !== 'all' ? `?status=${activeTab}` : '';
      const res = await api.get(`/admin/orders${params}`);
      setOrders(res.data.orders);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, [activeTab]);

  const handleUpdateStatus = async (orderId, newStatus) => {
    setUpdating(orderId);
    try {
      await api.put(`/admin/orders/${orderId}/status`, { status: newStatus });
      await fetchOrders();
    } finally {
      setUpdating(null);
    }
  };

  const filtered = orders.filter(o =>
    search === '' ||
    String(o.id).includes(search) ||
    o.full_name?.toLowerCase().includes(search.toLowerCase())
  );

  const paginated = filtered.slice((page - 1) * perPage, page * perPage);
  const totalPages = Math.ceil(filtered.length / perPage);

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(w => w[0]).slice(-2).join('').toUpperCase();
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <AdminSidebar />
      <div style={S.content}>
        <div style={S.header}>
          <div>
            <h1 style={S.title}>Đơn hàng</h1>
            <p style={S.subtitle}>Theo dõi và xử lý các đơn hàng đang diễn ra.</p>
          </div>
          <div style={S.headerRight}>
            <div style={S.searchBox}>
              <FiSearch size={14} color="#B08070" />
              <input
                type="text"
                placeholder="Tìm ID đơn hoặc khách hàng..."
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
                style={S.searchInput}
              />
            </div>
            <button style={S.printBtn}><FiPrinter size={16} color="#7A4A2A" /></button>
          </div>
        </div>

        <div style={S.tabs}>
          {TABS.map(t => (
            <button
              key={t.key}
              style={{ ...S.tab, ...(activeTab === t.key ? S.tabActive : {}) }}
              onClick={() => { setActiveTab(t.key); setPage(1); }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div style={S.tableWrap}>
          <table style={S.table}>
            <thead>
              <tr style={S.theadRow}>
                {['MÃ ĐƠN', 'KHÁCH HÀNG', 'SẢN PHẨM', 'TỔNG TIỀN', 'TRẠNG THÁI', 'HÀNH ĐỘNG'].map(h => (
                  <th key={h} style={S.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: '#7A4A2A' }}>Đang tải...</td></tr>
              ) : paginated.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: '#7A4A2A' }}>Không có đơn hàng nào</td></tr>
              ) : paginated.map(order => {
                const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
                const StatusIcon = cfg.icon;
                const nextStatus = NEXT_STATUS[order.status];
                return (
                  <tr key={order.id} style={S.tr}>
                    <td style={S.td}>
                      <span style={S.orderId}>#{String(order.id).padStart(4, '0')}</span>
                    </td>
                    <td style={S.td}>
                      <div style={S.customerCell}>
                        <div style={{ ...S.customerAvatar, background: `hsl(${(order.user_id * 47) % 360}, 60%, 80%)` }}>
                          {getInitials(order.full_name)}
                        </div>
                        <div>
                          <div style={S.customerName}>{order.full_name || 'Khách'}</div>
                          <div style={S.customerEmail}>{order.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={S.td}>
                      <div style={S.productInfo}>
                        <div style={S.productText}>{order.delivery_address?.slice(0, 40)}...</div>
                        {order.note && <div style={S.noteText}>Ghi chú: {order.note}</div>}
                      </div>
                    </td>
                    <td style={S.td}>
                      <span style={S.amount}>{Number(order.total_amount).toLocaleString('vi-VN')}đ</span>
                    </td>
                    <td style={S.td}>
                      <div style={{ ...S.statusBadge, background: cfg.bg, color: cfg.color }}>
                        <StatusIcon size={12} />
                        {cfg.label}
                      </div>
                    </td>
                    <td style={S.td}>
                      <div style={S.actions}>
                        {nextStatus && (
                          <button
                            style={S.nextBtn}
                            onClick={() => handleUpdateStatus(order.id, nextStatus)}
                            disabled={updating === order.id}
                          >
                            {updating === order.id ? '...' : STATUS_CONFIG[nextStatus]?.label}
                          </button>
                        )}
                        {order.status === 'pending' && (
                          <button
                            style={S.cancelBtn}
                            onClick={() => handleUpdateStatus(order.id, 'cancelled')}
                            disabled={updating === order.id}
                          >
                            <FiXCircle size={14} />
                          </button>
                        )}
                        <button
                      style={S.detailBtn}
                      onClick={() => navigate(`/admin/orders/${order.id}`)}
                    >
                      Chi tiết →
                    </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {totalPages > 1 && (
            <div style={S.pagination}>
              <span style={S.paginationInfo}>
                Hiển thị {Math.min((page - 1) * perPage + 1, filtered.length)}–{Math.min(page * perPage, filtered.length)} trong số {filtered.length} đơn hàng
              </span>
              <div style={S.paginationBtns}>
                <button style={S.pageBtn} onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
                  <FiChevronLeft size={16} />
                </button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(p => (
                  <button key={p} style={{ ...S.pageBtn, ...(p === page ? S.pageBtnActive : {}) }} onClick={() => setPage(p)}>
                    {p}
                  </button>
                ))}
                <button style={S.pageBtn} onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
                  <FiChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const S = {
  content: { flex: 1, padding: '32px 36px', background: '#FAF7F4', overflowY: 'auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  title: { fontSize: 28, color: '#1A0A00', marginBottom: 4 },
  subtitle: { fontSize: 13, color: '#7A4A2A' },
  headerRight: { display: 'flex', alignItems: 'center', gap: 12 },
  searchBox: { display: 'flex', alignItems: 'center', gap: 8, background: 'white', border: '1px solid #F0D5C8', borderRadius: 10, padding: '10px 16px', width: 280 },
  searchInput: { border: 'none', outline: 'none', fontSize: 13, background: 'transparent', flex: 1 },
  printBtn: { width: 40, height: 40, borderRadius: 10, border: '1px solid #F0D5C8', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  tabs: { display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' },
  tab: { padding: '9px 20px', borderRadius: 24, border: '1.5px solid #F0D5C8', background: 'white', fontSize: 13, cursor: 'pointer', fontWeight: 500, color: '#7A4A2A' },
  tabActive: { background: '#C84B11', color: 'white', border: '1.5px solid #C84B11' },
  tableWrap: { background: 'white', borderRadius: 16, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  theadRow: { background: '#FFF5F0' },
  th: { padding: '14px 16px', fontSize: 11, color: '#7A4A2A', fontWeight: 700, textAlign: 'left', letterSpacing: 0.5, borderBottom: '1px solid #F0D5C8' },
  tr: { borderBottom: '1px solid #F9F0EB', transition: 'background 0.1s' },
  td: { padding: '14px 16px', verticalAlign: 'middle' },
  orderId: { fontSize: 13, fontWeight: 700, color: '#C84B11' },
  customerCell: { display: 'flex', alignItems: 'center', gap: 10 },
  customerAvatar: { width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#5A3010', flexShrink: 0 },
  customerName: { fontSize: 13, fontWeight: 600, color: '#1A0A00' },
  customerEmail: { fontSize: 11, color: '#7A4A2A' },
  productInfo: { maxWidth: 200 },
  productText: { fontSize: 12, color: '#1A0A00' },
  noteText: { fontSize: 11, color: '#7A4A2A', marginTop: 2 },
  amount: { fontWeight: 700, fontSize: 14, color: '#1A0A00' },
  statusBadge: { display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 },
  actions: { display: 'flex', alignItems: 'center', gap: 6 },
  nextBtn: { background: '#C84B11', color: 'white', border: 'none', padding: '6px 12px', borderRadius: 8, fontSize: 11, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' },
  cancelBtn: { width: 30, height: 30, borderRadius: 8, border: '1px solid #FEE2E2', background: '#FEF2F2', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#DC2626' },
  detailBtn: { background: 'none', border: 'none', color: '#C84B11', fontSize: 12, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' },
  pagination: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderTop: '1px solid #F0D5C8' },
  paginationInfo: { fontSize: 13, color: '#7A4A2A' },
  paginationBtns: { display: 'flex', gap: 6 },
  pageBtn: { width: 36, height: 36, borderRadius: '50%', border: '1px solid #F0D5C8', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 500, color: '#7A4A2A' },
  pageBtnActive: { background: '#C84B11', color: 'white', border: '1px solid #C84B11', fontWeight: 700 },
};
