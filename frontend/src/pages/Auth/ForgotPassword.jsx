import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  FiMail, FiLock, FiShield, FiAlertCircle,
  FiCheckCircle, FiArrowLeft
} from 'react-icons/fi';
import authService from '../../services/authService';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authService.forgotPassword({ email });
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={S.page}>
      <div style={S.left}>
        <div style={S.leftOverlay}/>
        <div style={S.leftContent}>
          <div style={S.brand}><div style={S.brandDot}><FiMail size={13} color="white"/></div><span style={S.brandName}>ẨM THỰC VIỆT</span></div>
          <h1 style={S.leftTitle}>Khôi phục<br/>tài khoản</h1>
          <p style={S.leftDesc}>Đừng lo, chúng tôi sẽ giúp bạn lấy lại quyền truy cập ngay.</p>
        </div>
      </div>
      <div style={S.right}>
        <div style={S.card}>
          <Link to="/login" style={S.backLink}><FiArrowLeft size={14}/> Quay lại đăng nhập</Link>
          {sent ? (
            <div style={S.sentWrap}>
              <div style={S.sentIcon}><FiCheckCircle size={40} color="#059669"/></div>
              <h2 style={S.cardTitle}>Kiểm tra email của bạn</h2>
              <p style={S.cardSub}>Chúng tôi đã gửi hướng dẫn đặt lại mật khẩu đến<br/><strong>{email}</strong></p>
              <p style={{fontSize:13,color:'#7A4A2A',marginTop:4}}>Không thấy? Kiểm tra thư mục Spam.</p>
              <Link to="/login" style={S.submitBtn}>Quay lại đăng nhập</Link>
            </div>
          ) : (
            <>
              <h2 style={S.cardTitle}>Quên mật khẩu?</h2>
              <p style={S.cardSub}>Nhập email tài khoản, chúng tôi sẽ gửi link đặt lại mật khẩu.</p>
              {error && <div style={S.errBox}><FiAlertCircle size={14}/> {error}</div>}
              <form onSubmit={handleSubmit}>
                <div style={S.field}>
                  <label style={S.lbl}>EMAIL TÀI KHOẢN</label>
                  <div style={S.inpWrap}>
                    <FiMail size={15} color="#B08070"/>
                    <input type="email" placeholder="vidu@saigon.vn" style={S.inp} value={email} onChange={e=>setEmail(e.target.value)} required/>
                  </div>
                </div>
                <button type="submit" style={S.submitBtn} disabled={loading}>
                  {loading ? 'ĐANG GỬI...' : 'GỬI LINK ĐẶT LẠI MẬT KHẨU'}
                </button>
              </form>
            </>
          )}
        </div>
        <div style={S.foot}><span>© 2024 ẨM THỰC VIỆT</span><span>•</span><span>TRỢ GIÚP</span></div>
      </div>
    </div>
  );
}

export function ResetPasswordPage() {
  // Fix: dùng useSearchParams thay window.location.search
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [form, setForm] = useState({ new_password: '', confirm: '' });
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!token) { setError('Link không hợp lệ. Vui lòng yêu cầu lại.'); return; }
    if (form.new_password.length < 6) { setError('Mật khẩu phải có ít nhất 6 ký tự'); return; }
    if (form.new_password !== form.confirm) { setError('Mật khẩu xác nhận không khớp'); return; }
    setLoading(true);
    try {
      await authService.resetPassword({ token, new_password: form.new_password });
      setDone(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Link đã hết hạn hoặc không hợp lệ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={S.page}>
      <div style={S.left}>
        <div style={S.leftOverlay}/>
        <div style={S.leftContent}>
          <div style={S.brand}><div style={S.brandDot}><FiLock size={13} color="white"/></div><span style={S.brandName}>ẨM THỰC VIỆT</span></div>
          <h1 style={S.leftTitle}>Mật khẩu<br/>mới</h1>
          <p style={S.leftDesc}>Tạo mật khẩu mạnh để bảo vệ tài khoản của bạn.</p>
        </div>
      </div>
      <div style={S.right}>
        <div style={S.card}>
          {done ? (
            <div style={S.sentWrap}>
              <div style={S.sentIcon}><FiCheckCircle size={40} color="#059669"/></div>
              <h2 style={S.cardTitle}>Đặt lại thành công!</h2>
              <p style={S.cardSub}>Bạn có thể đăng nhập bằng mật khẩu mới.</p>
              <Link to="/login" style={S.submitBtn}>Đăng nhập ngay</Link>
            </div>
          ) : (
            <>
              <h2 style={S.cardTitle}>Đặt lại mật khẩu</h2>
              <p style={S.cardSub}>Nhập mật khẩu mới cho tài khoản của bạn.</p>
              {!token && <div style={S.errBox}><FiAlertCircle size={14}/> Link không hợp lệ. <Link to="/forgot-password" style={{color:'#C84B11'}}>Yêu cầu lại</Link></div>}
              {error && <div style={S.errBox}><FiAlertCircle size={14}/> {error}</div>}
              <form onSubmit={handleSubmit}>
                <div style={S.field}>
                  <label style={S.lbl}>MẬT KHẨU MỚI</label>
                  <div style={S.inpWrap}>
                    <FiLock size={15} color="#B08070"/>
                    <input type="password" placeholder="Tối thiểu 6 ký tự" style={S.inp} value={form.new_password} onChange={e=>setForm({...form,new_password:e.target.value})} required/>
                  </div>
                </div>
                <div style={S.field}>
                  <label style={S.lbl}>XÁC NHẬN MẬT KHẨU</label>
                  <div style={S.inpWrap}>
                    <FiShield size={15} color="#B08070"/>
                    <input type="password" placeholder="Nhập lại mật khẩu mới" style={S.inp} value={form.confirm} onChange={e=>setForm({...form,confirm:e.target.value})} required/>
                  </div>
                </div>
                <div style={S.strengthNote}><FiShield size={13} color="#C84B11"/><span>Mật khẩu mạnh có ít nhất 8 ký tự, bao gồm chữ hoa và số.</span></div>
                <button type="submit" style={{...S.submitBtn,marginTop:16}} disabled={loading||!token}>
                  {loading ? 'ĐANG XỬ LÝ...' : 'ĐẶT LẠI MẬT KHẨU'}
                </button>
              </form>
            </>
          )}
        </div>
        <div style={S.foot}><span>© 2024 ẨM THỰC VIỆT</span><span>•</span><span>TRỢ GIÚP</span></div>
      </div>
    </div>
  );
}

const S = {
  page:{display:'flex',minHeight:'100vh'},
  left:{width:'40%',position:'relative',overflow:'hidden',background:'url(https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=800) center/cover',flexShrink:0},
  leftOverlay:{position:'absolute',inset:0,background:'linear-gradient(to top,rgba(0,0,0,0.82) 0%,rgba(0,0,0,0.3) 60%,transparent 100%)'},
  leftContent:{position:'relative',zIndex:1,height:'100%',display:'flex',flexDirection:'column',justifyContent:'flex-end',padding:'40px 36px'},
  brand:{display:'flex',alignItems:'center',gap:8,marginBottom:'auto',paddingTop:32},
  brandDot:{width:28,height:28,borderRadius:'50%',background:'#C84B11',display:'flex',alignItems:'center',justifyContent:'center'},
  brandName:{color:'white',fontWeight:700,fontSize:14,letterSpacing:1},
  leftTitle:{fontSize:48,fontWeight:900,color:'white',lineHeight:1.1,marginBottom:16},
  leftDesc:{fontSize:14,color:'rgba(255,255,255,0.8)',lineHeight:1.7,marginBottom:32,maxWidth:260},
  right:{flex:1,background:'#FFF8F5',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'40px 24px'},
  card:{width:'100%',maxWidth:420,background:'white',borderRadius:20,padding:'36px 40px',boxShadow:'0 4px 24px rgba(200,75,17,0.08)'},
  backLink:{display:'inline-flex',alignItems:'center',gap:6,fontSize:13,color:'#7A4A2A',marginBottom:24,textDecoration:'none'},
  sentWrap:{display:'flex',flexDirection:'column',alignItems:'center',gap:12,textAlign:'center'},
  sentIcon:{width:80,height:80,borderRadius:'50%',background:'#D1FAE5',display:'flex',alignItems:'center',justifyContent:'center'},
  cardTitle:{fontSize:22,fontWeight:800,color:'#1A0A00',marginBottom:6},
  cardSub:{fontSize:13,color:'#7A4A2A',marginBottom:16,lineHeight:1.7,textAlign:'center'},
  errBox:{display:'flex',alignItems:'center',gap:8,background:'#FEE2E2',color:'#991B1B',padding:'10px 14px',borderRadius:8,fontSize:13,marginBottom:14},
  field:{marginBottom:14},
  lbl:{display:'block',fontSize:11,fontWeight:600,color:'#7A4A2A',letterSpacing:0.5,marginBottom:6},
  inpWrap:{display:'flex',alignItems:'center',background:'#FFF5F0',borderRadius:10,border:'1.5px solid #F0D5C8',padding:'0 14px',gap:10},
  inp:{flex:1,border:'none',background:'transparent',padding:'13px 0',fontSize:14,outline:'none',color:'#1A0A00'},
  strengthNote:{display:'flex',alignItems:'center',gap:8,background:'#FFF5F0',padding:'10px 14px',borderRadius:8,fontSize:12,color:'#7A4A2A',marginTop:4},
  submitBtn:{display:'flex',alignItems:'center',justifyContent:'center',width:'100%',background:'linear-gradient(135deg,#C84B11,#E8601C)',color:'white',border:'none',padding:'14px',borderRadius:10,fontWeight:700,fontSize:14,cursor:'pointer',textDecoration:'none',boxSizing:'border-box'},
  foot:{display:'flex',gap:12,fontSize:11,color:'#B08070',marginTop:24,letterSpacing:0.5},
};
