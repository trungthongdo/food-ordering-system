import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  FiUser, FiMail, FiLock, FiShield,
  FiUserPlus, FiAlertCircle
} from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';
import { FaFacebook } from 'react-icons/fa';
import authService from '../../services/authService';
import { useAuth } from '../../context/AuthContext';

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ full_name: '', email: '', password: '', confirm_password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm_password) return setError('Mật khẩu xác nhận không khớp');
    if (form.password.length < 6) return setError('Mật khẩu phải có ít nhất 6 ký tự');
    setLoading(true);
    try {
      const { confirm_password, ...data } = form;
      const res = await authService.register(data);
      login(res.data.token, res.data.user);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Đăng ký thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={S.page}>
      {/* Left */}
      <div style={S.left}>
        <div style={S.leftOverlay} />
        <div style={S.leftContent}>
          <div style={S.brand}>
            <div style={S.brandDot}><FiUserPlus size={13} color="white" /></div>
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

      {/* Right */}
      <div style={S.right}>
        <div style={S.card}>
          <div style={S.topRow}>
            <div style={S.logoText}>Ẩm Thực Việt</div>
            <Link to="/login" style={S.loginLink}>Đã có tài khoản?</Link>
          </div>

          <h2 style={S.title}>Kiến tạo hành trình mới</h2>
          <p style={S.subtitle}>Tham gia cộng đồng để khám phá những hương vị độc bản của Sài Gòn.</p>

          {error && (
            <div style={S.errBox}>
              <FiAlertCircle size={14} /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Họ tên */}
            <div style={S.field}>
              <label style={S.lbl}>HỌ VÀ TÊN</label>
              <div style={S.inpWrap}>
                <FiUser size={15} color="#B08070" />
                <input
                  type="text"
                  placeholder="Nguyễn Văn A"
                  style={S.inp}
                  value={form.full_name}
                  onChange={e => setForm({ ...form, full_name: e.target.value })}
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div style={S.field}>
              <label style={S.lbl}>EMAIL HOẶC SỐ ĐIỆN THOẠI</label>
              <div style={S.inpWrap}>
                <FiMail size={15} color="#B08070" />
                <input
                  type="text"
                  placeholder="name@example.com"
                  style={S.inp}
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
            </div>

            {/* Mật khẩu 2 cột */}
            <div style={S.passRow}>
              <div style={S.field}>
                <label style={S.lbl}>MẬT KHẨU</label>
                <div style={S.inpWrap}>
                  <FiLock size={15} color="#B08070" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    style={S.inp}
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div style={S.field}>
                <label style={S.lbl}>XÁC NHẬN</label>
                <div style={S.inpWrap}>
                  <FiShield size={15} color="#B08070" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    style={S.inp}
                    value={form.confirm_password}
                    onChange={e => setForm({ ...form, confirm_password: e.target.value })}
                    required
                  />
                </div>
              </div>
            </div>

            <button type="submit" style={S.submitBtn} disabled={loading}>
              {loading ? 'ĐANG ĐĂNG KÝ...' : 'Đăng Ký Ngay'}
            </button>
          </form>

          <div style={S.divider}><span style={S.dividerText}>HOẶC ĐĂNG KÝ BẰNG</span></div>

          <div style={S.socialRow}>
            <button style={S.socialBtn}>
              <FcGoogle size={18} /> Google
            </button>
            <button style={{ ...S.socialBtn, background: '#E8F0FE' }}>
              <FaFacebook size={18} color="#1877F2" /> Facebook
            </button>
          </div>

          <p style={S.terms}>
            Bằng cách đăng ký, bạn đồng ý với{' '}
            <span style={S.termsLink}>Điều khoản dịch vụ</span> và{' '}
            <span style={S.termsLink}>Chính sách bảo mật</span> của Ẩm Thực Việt.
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
  card: { width: '100%', maxWidth: 460, background: 'white', borderRadius: 20, padding: '32px 40px', boxShadow: '0 4px 24px rgba(200,75,17,0.08)' },
  topRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  logoText: { fontSize: 16, fontWeight: 700, color: '#C84B11' },
  loginLink: { fontSize: 13, color: '#7A4A2A', background: '#FFF5F0', padding: '6px 16px', borderRadius: 20, border: '1px solid #F0D5C8', textDecoration: 'none' },
  title: { fontSize: 22, fontWeight: 800, color: '#1A0A00', marginBottom: 4 },
  subtitle: { fontSize: 13, color: '#7A4A2A', marginBottom: 20, lineHeight: 1.6 },
  errBox: { display: 'flex', alignItems: 'center', gap: 8, background: '#FEE2E2', color: '#991B1B', padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 16 },
  field: { marginBottom: 14 },
  passRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 },
  lbl: { display: 'block', fontSize: 11, fontWeight: 600, color: '#7A4A2A', letterSpacing: 0.5, marginBottom: 6 },
  inpWrap: { display: 'flex', alignItems: 'center', background: '#FFF5F0', borderRadius: 10, border: '1.5px solid #F0D5C8', padding: '0 12px', gap: 8 },
  inp: { flex: 1, border: 'none', background: 'transparent', padding: '12px 0', fontSize: 13, outline: 'none', color: '#1A0A00' },
  submitBtn: { width: '100%', background: 'linear-gradient(135deg, #C84B11, #E8601C)', color: 'white', border: 'none', padding: '14px', borderRadius: 10, fontWeight: 700, fontSize: 15, cursor: 'pointer', marginTop: 4 },
  divider: { textAlign: 'center', margin: '18px 0', borderTop: '1px solid #F0D5C8', position: 'relative' },
  dividerText: { background: 'white', padding: '0 12px', fontSize: 11, color: '#B08070', letterSpacing: 0.5, position: 'relative', top: -8 },
  socialRow: { display: 'flex', gap: 12, marginBottom: 16 },
  socialBtn: { flex: 1, background: '#F5F0EE', border: '1px solid #F0D5C8', borderRadius: 10, padding: '10px', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 },
  terms: { fontSize: 11, color: '#7A4A2A', textAlign: 'center', lineHeight: 1.6 },
  termsLink: { color: '#C84B11', fontWeight: 600, cursor: 'pointer' },
  foot: { display: 'flex', gap: 12, fontSize: 11, color: '#B08070', marginTop: 20, letterSpacing: 0.5 },
};
