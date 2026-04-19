import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  FiMail, FiLock, FiEye, FiEyeOff,
  FiLogIn, FiAlertCircle
} from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';
import { FaFacebook } from 'react-icons/fa';
import authService from '../../services/authService';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authService.login(form);
      login(res.data.token, res.data.user);
      navigate(res.data.user.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Email hoặc mật khẩu không đúng');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={S.page}>
      {/* Left - food image */}
      <div style={S.left}>
        <div style={S.leftOverlay} />
        <div style={S.leftContent}>
          <div style={S.brand}>
            <div style={S.brandDot}><FiLogIn size={13} color="white" /></div>
            <span style={S.brandName}>ẨM THỰC VIỆT</span>
          </div>
          <h1 style={S.leftTitle}>Vibrant<br />Saigon</h1>
          <p style={S.leftDesc}>Tôn vinh ẩm thực Việt đương đại qua từng hương vị đậm đà và tinh tế.</p>
          <div style={S.leftFoot}>
            <div style={S.avatarRow}>
              {['👩','👨','👩'].map((a, i) => (
                <div key={i} style={{ ...S.miniAvatar, marginLeft: i > 0 ? -10 : 0 }}>{a}</div>
              ))}
            </div>
            <span style={S.leftCount}>+5,000 thực khách đang chờ bạn</span>
          </div>
        </div>
      </div>

      {/* Right - form */}
      <div style={S.right}>
        <div style={S.card}>
          {/* Tab */}
          <div style={S.tabs}>
            <button style={{ ...S.tab, ...S.tabOn }}>Đăng nhập</button>
            <button style={S.tab} onClick={() => navigate('/register')}>Đăng ký</button>
          </div>

          <h2 style={S.title}>Chào mừng trở lại!</h2>
          <p style={S.subtitle}>Hương vị Việt đang chờ bạn thưởng thức.</p>

          {error && (
            <div style={S.errBox}>
              <FiAlertCircle size={14} /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={S.field}>
              <label style={S.lbl}>EMAIL HOẶC SỐ ĐIỆN THOẠI</label>
              <div style={S.inpWrap}>
                <FiMail size={15} color="#B08070" />
                <input
                  type="text"
                  placeholder="vidu@saigon.vn"
                  style={S.inp}
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div style={S.field}>
              <div style={S.lblRow}>
                <label style={S.lbl}>MẬT KHẨU</label>
                <Link to="/forgot-password" style={S.forgotLink}>QUÊN MẬT KHẨU?</Link>
              </div>
              <div style={S.inpWrap}>
                <FiLock size={15} color="#B08070" />
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••"
                  style={S.inp}
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  required
                />
                <button type="button" style={S.eyeBtn} onClick={() => setShowPass(!showPass)}>
                  {showPass ? <FiEyeOff size={15} color="#B08070" /> : <FiEye size={15} color="#B08070" />}
                </button>
              </div>
            </div>

            <div style={S.rememberRow}>
              <input type="checkbox" id="remember" style={{ marginRight: 6 }} />
              <label htmlFor="remember" style={S.rememberLbl}>Ghi nhớ đăng nhập</label>
            </div>

            <button type="submit" style={S.submitBtn} disabled={loading}>
              {loading ? 'ĐANG ĐĂNG NHẬP...' : 'ĐĂNG NHẬP NGAY'}
            </button>
          </form>

          <div style={S.divider}><span style={S.dividerText}>HOẶC TIẾP TỤC VỚI</span></div>

          <div style={S.socialRow}>
            <button style={S.socialBtn}>
              <FcGoogle size={18} /> GOOGLE
            </button>
            <button style={{ ...S.socialBtn, background: '#E8F0FE' }}>
              <FaFacebook size={18} color="#1877F2" /> FACEBOOK
            </button>
          </div>

          <p style={S.switchText}>
            Bạn chưa có tài khoản?{' '}
            <Link to="/register" style={S.switchLink}>Đăng ký tham gia</Link>
          </p>
        </div>

        <div style={S.foot}>
          <span>© 2024 ẨM THỰC VIỆT</span>
          <span>•</span><span>BẢO MẬT</span>
          <span>•</span><span>TRỢ GIÚP</span>
        </div>
      </div>
    </div>
  );
}

const S = {
  page: { display: 'flex', minHeight: '100vh' },
  left: { width: '40%', position: 'relative', overflow: 'hidden', background: 'url(https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=800) center/cover', flexShrink: 0 },
  leftOverlay: { position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.3) 60%, transparent 100%)' },
  leftContent: { position: 'relative', zIndex: 1, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '40px 36px' },
  brand: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 'auto', paddingTop: 32 },
  brandDot: { width: 28, height: 28, borderRadius: '50%', background: '#C84B11', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  brandName: { color: 'white', fontWeight: 700, fontSize: 14, letterSpacing: 1 },
  leftTitle: { fontSize: 52, fontWeight: 900, color: 'white', lineHeight: 1.1, marginBottom: 16 },
  leftDesc: { fontSize: 14, color: 'rgba(255,255,255,0.8)', lineHeight: 1.7, marginBottom: 24, maxWidth: 260 },
  leftFoot: { display: 'flex', alignItems: 'center', gap: 12 },
  avatarRow: { display: 'flex' },
  miniAvatar: { width: 32, height: 32, borderRadius: '50%', background: '#C84B11', border: '2px solid white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 },
  leftCount: { fontSize: 13, color: 'rgba(255,255,255,0.9)', fontWeight: 500 },
  right: { flex: 1, background: '#FFF8F5', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' },
  card: { width: '100%', maxWidth: 440, background: 'white', borderRadius: 20, padding: '36px 40px', boxShadow: '0 4px 24px rgba(200,75,17,0.08)' },
  tabs: { display: 'flex', background: '#FFF5F0', borderRadius: 32, padding: 4, marginBottom: 28 },
  tab: { flex: 1, padding: '10px', borderRadius: 28, border: 'none', background: 'none', fontSize: 14, fontWeight: 500, cursor: 'pointer', color: '#7A4A2A', transition: 'all 0.2s' },
  tabOn: { background: '#C84B11', color: 'white', fontWeight: 600 },
  title: { fontSize: 24, fontWeight: 800, color: '#1A0A00', marginBottom: 4 },
  subtitle: { fontSize: 13, color: '#7A4A2A', marginBottom: 24 },
  errBox: { display: 'flex', alignItems: 'center', gap: 8, background: '#FEE2E2', color: '#991B1B', padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 16 },
  field: { marginBottom: 16 },
  lbl: { display: 'block', fontSize: 11, fontWeight: 600, color: '#7A4A2A', letterSpacing: 0.5, marginBottom: 6 },
  lblRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  forgotLink: { fontSize: 11, fontWeight: 600, color: '#C84B11', letterSpacing: 0.5, textDecoration: 'none' },
  inpWrap: { display: 'flex', alignItems: 'center', background: '#FFF5F0', borderRadius: 10, border: '1.5px solid #F0D5C8', padding: '0 14px', gap: 10 },
  inp: { flex: 1, border: 'none', background: 'transparent', padding: '13px 0', fontSize: 14, outline: 'none', color: '#1A0A00' },
  eyeBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' },
  rememberRow: { display: 'flex', alignItems: 'center', marginBottom: 20 },
  rememberLbl: { fontSize: 13, color: '#7A4A2A', cursor: 'pointer' },
  submitBtn: { width: '100%', background: 'linear-gradient(135deg, #C84B11, #E8601C)', color: 'white', border: 'none', padding: '14px', borderRadius: 10, fontWeight: 700, fontSize: 14, cursor: 'pointer', letterSpacing: 0.5 },
  divider: { textAlign: 'center', margin: '20px 0', position: 'relative', borderTop: '1px solid #F0D5C8' },
  dividerText: { background: 'white', padding: '0 12px', fontSize: 11, color: '#B08070', letterSpacing: 0.5, position: 'relative', top: -8 },
  socialRow: { display: 'flex', gap: 12, marginBottom: 20 },
  socialBtn: { flex: 1, background: '#F5F0EE', border: '1px solid #F0D5C8', borderRadius: 10, padding: '11px', fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, letterSpacing: 0.5 },
  switchText: { textAlign: 'center', fontSize: 13, color: '#7A4A2A' },
  switchLink: { color: '#C84B11', fontWeight: 600, textDecoration: 'none' },
  foot: { display: 'flex', gap: 12, fontSize: 11, color: '#B08070', marginTop: 24, letterSpacing: 0.5 },
};
