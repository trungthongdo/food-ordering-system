import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/axios';
import { FiGrid, FiShoppingBag, FiMenu, FiPlus, FiLogOut } from 'react-icons/fi';

import { 
  FaMoneyBillWave, 
  FaClipboardList, 
  FaCheckCircle, 
  FaHourglassHalf 
} from 'react-icons/fa';
function AdminSidebar() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = async () => {
    if (window.confirm('Bạn có chắc chắn muốn đăng xuất khỏi hệ thống quản trị?')) {
      await logout();
      navigate('/login'); // Chuyển về trang login sau khi đăng xuất
    }
  };
  const links = [
    { path: '/admin',          label: 'Bảng điều khiển', icon: <FiGrid size={16} /> },
    { path: '/admin/orders',   label: 'Quản lý đơn hàng', icon: <FiShoppingBag size={16} /> },
    { path: '/admin/products', label: 'Quản lý thực đơn', icon: <FiMenu size={16} /> },
  ];
  return (
    <aside style={sideStyles.sidebar}>
      <div style={sideStyles.logo}>
        <div style={sideStyles.logoTitle}>Ẩm Thực Việt</div>
        <div style={sideStyles.logoSub}>Hệ thống quản trị nội bộ</div>
      </div>
      <nav style={sideStyles.nav}>
        {links.map(l => (
          <Link key={l.path} to={l.path} style={{
            ...sideStyles.navItem,
            ...(location.pathname === l.path ? sideStyles.navItemActive : {}),
          }}>
            {l.icon} {l.label}
          </Link>
        ))}
      </nav>
      <div style={sideStyles.bottom}>
        <div style={sideStyles.userInfo}>
          <div style={sideStyles.avatar}>{user?.full_name?.charAt(0)}</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600 }}>Quản trị viên</div>
            <div style={{ fontSize: 11, color: '#7A4A2A' }}>{user?.full_name}</div>
          </div>
        </div>
        {/* Nút này chỉ navigate sang trang products — modal ở AdminProductsPage */}
       
        <button style={sideStyles.logoutBtn} onClick={handleLogout}>
          <FiLogOut size={14} style={{ marginRight: 8 }} /> Đăng xuất
        </button>
      </div>
    </aside>
  );
}

const sideStyles = {logoutBtn: {
    width: '100%',
    marginTop: 12,
    background: '#C84B11', 
    color: 'white',        
    border: 'none',
    padding: '10px',
    borderRadius: 10,
    fontWeight: 600,      
    cursor: 'pointer',
    fontSize: 13,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.15s ease-in-out',
  },
  sidebar: {
    width: 220, background: '#FFF5F0', borderRight: '1px solid #F0D5C8',
    minHeight: '100vh', display: 'flex', flexDirection: 'column', padding: '24px 0', flexShrink: 0,
  },
  logo: { padding: '0 20px 24px', borderBottom: '1px solid #F0D5C8' },
  logoTitle: { fontSize: 18, fontWeight: 700, color: '#C84B11' },
  logoSub: { fontSize: 11, color: '#7A4A2A', marginTop: 2 },
  nav: { flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 4 },
  navItem: {
    display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
    borderRadius: 10, fontSize: 13, color: '#7A4A2A', fontWeight: 500, transition: 'all 0.15s',
    textDecoration: 'none',
  },
  navItemActive: { background: '#FDE8DC', color: '#C84B11', fontWeight: 700 },
  bottom: { padding: '16px 12px', borderTop: '1px solid #F0D5C8' },
  userInfo: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 },
  avatar: {
    width: 36, height: 36, borderRadius: '50%', background: '#C84B11',
    color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700,
  },
  addBtn: {
    width: '100%', background: '#C84B11', color: 'white', border: 'none',
    padding: '10px', borderRadius: 10, fontWeight: 600, cursor: 'pointer', fontSize: 13,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats').then(res => setStats(res.data)).finally(() => setLoading(false));
  }, []);

  return (
    <div style={styles.layout}>
      <AdminSidebar />
      <div style={styles.content}>
        <div style={styles.topbar}>
          <div>
            <h1 style={styles.greeting}>Xin chào, Admin!</h1>
            <p style={styles.greetingSub}>Hôm nay là một ngày tuyệt vời để kinh doanh.</p>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 60, color: '#7A4A2A' }}>Đang tải...</div>
        ) : stats && (
          <>
            <div style={styles.statsGrid}>
              {[
                { 
    label: 'Tổng doanh thu', 
    value: Number(stats.summary.total_revenue || 0).toLocaleString('vi-VN') + 'đ', 
    icon: <FaMoneyBillWave color="#2ecc71" />, 
    change: '+12.5%' 
  },
  { 
    label: 'Tổng đơn hàng', 
    value: stats.summary.total_orders, 
    icon: <FaClipboardList color="#3498db" />, 
    change: '+8.2%' 
  },
  { 
    label: 'Hoàn thành', 
    value: stats.summary.completed, 
    icon: <FaCheckCircle color="#27ae60" />, 
    change: '' 
  },
  { 
    label: 'Chờ duyệt', 
    value: stats.summary.pending, 
    icon: <FaHourglassHalf color="#f1c40f" />, 
    change: '' 
  },
              ].map((s, i) => (
                <div key={i} style={styles.statCard}>
                  <div style={styles.statIcon}>{s.icon}</div>
                  {s.change && <span style={styles.statChange}>{s.change}</span>}
                  <div style={styles.statLabel}>{s.label}</div>
                  <div style={styles.statValue}>{s.value}</div>
                </div>
              ))}
            </div>

            <div style={styles.row}>
              <div style={styles.recentOrders}>
                <div style={styles.cardHeader}>
                  <span style={styles.cardTitle}>Đơn hàng gần đây</span>
                  <Link to="/admin/orders" style={styles.seeAll}>Xem tất cả</Link>
                </div>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      {['MÃ ĐƠN', 'THỜI GIAN', 'GIÁ TRỊ', 'TRẠNG THÁI'].map(h => (
                        <th key={h} style={styles.th}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(stats.revenue_by_date || []).slice(0, 5).map((row, i) => (
                      <tr key={i} style={styles.tr}>
                        <td style={styles.td}>#{String(i + 1).padStart(4, '0')}</td>
                        <td style={styles.td}>{new Date(row.order_date).toLocaleDateString('vi-VN')}</td>
                        <td style={styles.td}>{Number(row.revenue || 0).toLocaleString('vi-VN')}đ</td>
                        <td style={styles.td}>
                          <span style={{ background: '#D1FAE5', color: '#065F46', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600 }}>
                            {row.completed_orders} hoàn thành
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div style={styles.topProducts}>
                <div style={styles.cardHeader}>
                  <span style={styles.cardTitle}>Món bán chạy</span>
                </div>
                {(stats.top_products || []).slice(0, 5).map((p, i) => (
                  <div key={p.id} style={styles.topProd}>
                    <div style={styles.topProdRank}>#{i + 1}</div>
                    <div style={{ flex: 1 }}>
                      <div style={styles.topProdName}>{p.name}</div>
                      <div style={styles.topProdSold}>{p.total_sold} đơn hàng</div>
                    </div>
                  </div>
                ))}
                {(!stats.top_products || stats.top_products.length === 0) && (
                  <div style={{ textAlign: 'center', color: '#7A4A2A', padding: '20px 0', fontSize: 13 }}>
                    Chưa có dữ liệu
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export { AdminSidebar };

const styles = {
  layout: { display: 'flex', minHeight: '100vh' },
  content: { flex: 1, padding: '32px', background: '#FAF7F4', overflowY: 'auto' },
  topbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 },
  greeting: { fontSize: 26, color: '#1A0A00' },
  greetingSub: { fontSize: 13, color: '#7A4A2A', marginTop: 4 },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 },
  statCard: { background: 'white', borderRadius: 16, padding: '20px', position: 'relative', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  statIcon: { fontSize: 28, marginBottom: 10 },
  statChange: { position: 'absolute', top: 16, right: 16, background: '#D1FAE5', color: '#065F46', fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 20 },
  statLabel: { fontSize: 13, color: '#7A4A2A', marginBottom: 6 },
  statValue: { fontSize: 24, fontWeight: 800, color: '#1A0A00' },
  row: { display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20 },
  recentOrders: { background: 'white', borderRadius: 16, padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  topProducts: { background: 'white', borderRadius: 16, padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  cardTitle: { fontWeight: 700, fontSize: 15, color: '#1A0A00' },
  seeAll: { fontSize: 12, color: '#C84B11', fontWeight: 500 },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '10px 12px', fontSize: 11, color: '#7A4A2A', fontWeight: 600, textAlign: 'left', borderBottom: '1px solid #F0D5C8', letterSpacing: 0.5 },
  tr: { borderBottom: '1px solid #F9F0EB' },
  td: { padding: '12px 12px', fontSize: 13, color: '#1A0A00' },
  topProd: { display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid #F9F0EB' },
  topProdRank: { fontSize: 15, fontWeight: 700, color: '#C84B11', minWidth: 24 },
  topProdImg: { width: 40, height: 40, borderRadius: 8, background: '#FFF5F0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 },
  topProdName: { fontSize: 13, fontWeight: 600, color: '#1A0A00' },
  topProdSold: { fontSize: 11, color: '#7A4A2A' }
};
