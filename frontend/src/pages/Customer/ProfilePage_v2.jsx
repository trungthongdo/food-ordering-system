import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiUser, FiMapPin, FiLock, FiCreditCard, FiLogOut,
  FiPlus, FiTrash2, FiStar, FiCalendar, FiPhone,
  FiMail, FiShield, FiCheck, FiHeart
} from 'react-icons/fi';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/axios';

export default function ProfilePage() {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('info');
  const [addresses, setAddresses] = useState([]);
  const [form, setForm] = useState({ full_name: '', phone: '', birthday: '' });
  const [passForm, setPassForm] = useState({ old_password: '', new_password: '', confirm: '' });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [showAddAddr, setShowAddAddr] = useState(false);
  const [newAddr, setNewAddr] = useState({ label: 'Nhà', street: '', district: '', city: 'Hà Nội' });

  useEffect(() => {
    if (user) setForm({ full_name: user.full_name || '', phone: user.phone || '', birthday: user.birthday ? user.birthday.slice(0,10) : '' });
    api.get('/addresses').then(r => setAddresses(r.data.addresses));
  }, [user]);

  const flash = () => { setSaved(true); setTimeout(() => setSaved(false), 2500); };

  const handleSaveProfile = async () => {
    setSaving(true); setError('');
    try {
      await api.put('/users/profile', form);
      // Fix: gọi refreshUser để cập nhật user state trong context ngay lập tức
      await refreshUser();
      flash();
    } catch(e) { setError(e.response?.data?.message || 'Lỗi'); }
    finally { setSaving(false); }
  };

  const handleChangePass = async () => {
    if (passForm.new_password !== passForm.confirm) return setError('Mật khẩu xác nhận không khớp');
    if (passForm.new_password.length < 6) return setError('Mật khẩu phải có ít nhất 6 ký tự');
    setSaving(true); setError('');
    try {
      await api.put('/users/change-password', { old_password: passForm.old_password, new_password: passForm.new_password });
      setPassForm({ old_password: '', new_password: '', confirm: '' });
      flash();
    } catch(e) { setError(e.response?.data?.message || 'Lỗi'); }
    finally { setSaving(false); }
  };

  const handleAddAddress = async () => {
    if (!newAddr.street || !newAddr.district) { setError('Vui lòng nhập địa chỉ và quận/huyện'); return; }
    await api.post('/addresses', newAddr);
    const r = await api.get('/addresses');
    setAddresses(r.data.addresses);
    setShowAddAddr(false);
    setNewAddr({ label: 'Nhà', street: '', district: '', city: 'Hà Nội' });
    setError('');
  };

  const handleDeleteAddr = async (id) => {
    if (!window.confirm('Xóa địa chỉ này?')) return;
    await api.delete(`/addresses/${id}`);
    setAddresses(prev => prev.filter(a => a.id !== id));
  };

  const handleSetDefault = async (id) => {
    await api.put(`/addresses/${id}/default`);
    const r = await api.get('/addresses');
    setAddresses(r.data.addresses);
  };

  const menu = [
    { key: 'info',     Icon: FiUser,       label: 'Thông tin cá nhân' },
    { key: 'address',  Icon: FiMapPin,     label: 'Địa chỉ đã lưu' },
    { key: 'password', Icon: FiLock,       label: 'Đổi mật khẩu' },
  ];

  return (
    <div>
      <Navbar />
      <div style={S.page}>
        {/* Header */}
        <div style={S.header}>
          <div style={S.avatar}>{user?.full_name?.charAt(0)?.toUpperCase()}</div>
          <div>
            <h1 style={S.name}>{user?.full_name}</h1>
            <p style={S.email}>{user?.email}</p>
            {user?.birthday && (
              <p style={S.birthday}><FiCalendar size={12}/> Sinh nhật: {new Date(user.birthday).toLocaleDateString('vi-VN')}</p>
            )}
            <div style={S.badges}>
              <span style={S.badge}>MEMBER</span>
              <span style={S.badgeLoc}><FiMapPin size={11}/> Việt Nam</span>
            </div>
          </div>
        </div>

        <div style={S.layout}>
          {/* Sidebar */}
          <aside style={S.sidebar}>
            {menu.map(({ key, Icon, label }) => (
              <button key={key} style={{...S.menuItem,...(tab===key?S.menuItemOn:{})}} onClick={()=>{setTab(key);setError('');setSaved(false);}}>
                <Icon size={15} color={tab===key?'#C84B11':'#7A4A2A'}/> {label}
              </button>
            ))}
            <div style={S.hr}/>
            <button 
            style={S.logoutBtn} 
            onClick={() => {
              if (window.confirm('Bạn có chắc chắn muốn đăng xuất không?')) {
                logout();
                navigate('/');
              }
            }}
>
  <FiLogOut size={15} color="#C84B11"/> Đăng xuất
</button>
          </aside>

          {/* Content */}
          <div>
            {error && <div style={S.errBox}><FiShield size={14}/> {error}</div>}
            {saved && <div style={S.okBox}><FiCheck size={14}/> Lưu thay đổi thành công!</div>}

            {tab==='info' && (
              <div style={S.card}>
                <h2 style={S.cardTitle}>Thông tin cơ bản</h2>
                <div style={S.grid2}>
                  <div style={S.field}>
                    <label style={S.lbl}><FiUser size={12}/> Họ và tên</label>
                    <input style={S.inp} value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})} placeholder="Nguyễn Văn A"/>
                  </div>
                  <div style={S.field}>
                    <label style={S.lbl}><FiPhone size={12}/> Số điện thoại</label>
                    <input style={S.inp} value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="090 123 4567"/>
                  </div>
                  <div style={S.field}>
                    <label style={S.lbl}><FiCalendar size={12}/> Ngày sinh</label>
                    <input type="date" style={S.inp} value={form.birthday} max={new Date().toISOString().slice(0,10)} onChange={e=>setForm({...form,birthday:e.target.value})}/>
                  </div>
                  <div style={S.field}>
                    <label style={S.lbl}><FiMail size={12}/> Địa chỉ Email</label>
                    <div style={S.readonlyWrap}>
                      <span style={{flex:1,color:'#7A4A2A',fontSize:14}}>{user?.email}</span>
                      <span style={S.readonlyTag}>Không thể thay đổi</span>
                    </div>
                  </div>
                </div>
                <div style={S.cardFoot}>
                  <button style={S.saveBtn} onClick={handleSaveProfile} disabled={saving}>{saving?'Đang lưu...':'Lưu thay đổi'}</button>
                </div>
              </div>
            )}

            {tab==='address' && (
              <div>
                <div style={S.addrTop}>
                  <h2 style={S.cardTitle}>Địa chỉ giao hàng</h2>
                  <button style={S.addBtn} onClick={()=>setShowAddAddr(!showAddAddr)}><FiPlus size={14}/> Thêm địa chỉ mới</button>
                </div>
                {showAddAddr && (
                  <div style={S.addForm}>
                    <div style={S.grid2}>
                      <div style={S.field}><label style={S.lbl}>Nhãn</label>
                        <select style={S.inp} value={newAddr.label} onChange={e=>setNewAddr({...newAddr,label:e.target.value})}>
                          <option>Nhà</option><option>Văn phòng</option><option>Khác</option>
                        </select>
                      </div>
                      <div style={S.field}><label style={S.lbl}>Thành phố</label>
                        <input style={S.inp} value={newAddr.city} onChange={e=>setNewAddr({...newAddr,city:e.target.value})}/>
                      </div>
                      <div style={{...S.field,gridColumn:'1/-1'}}><label style={S.lbl}>Địa chỉ cụ thể *</label>
                        <input style={S.inp} placeholder="Số nhà, tên đường..." value={newAddr.street} onChange={e=>setNewAddr({...newAddr,street:e.target.value})}/>
                      </div>
                      <div style={{...S.field,gridColumn:'1/-1'}}><label style={S.lbl}>Quận/Huyện *</label>
                        <input style={S.inp} placeholder="Quận/Huyện..." value={newAddr.district} onChange={e=>setNewAddr({...newAddr,district:e.target.value})}/>
                      </div>
                    </div>
                    <div style={{display:'flex',gap:10,marginTop:12}}>
                      <button style={S.saveBtn} onClick={handleAddAddress}>Lưu địa chỉ</button>
                      <button style={S.cancelBtn} onClick={()=>setShowAddAddr(false)}>Huỷ</button>
                    </div>
                  </div>
                )}
                {addresses.length===0&&!showAddAddr
                  ? <div style={S.empty}><FiMapPin size={32} color="#F0D5C8"/><p>Chưa có địa chỉ nào. Thêm để đặt hàng nhanh hơn!</p></div>
                  : <div style={S.addrGrid}>
                      {addresses.map(a=>(
                        <div key={a.id} style={{...S.addrCard,...(a.is_default?S.addrCardOn:{})}}>
                          <div style={S.addrHead}>
                            <span style={S.addrLbl}>{a.is_default&&<span style={S.defTag}>Mặc định</span>} {a.label.toUpperCase()}</span>
                            <div style={{display:'flex',gap:6}}>
                              {!a.is_default&&<button style={S.icoBtnSm} onClick={()=>handleSetDefault(a.id)} title="Đặt mặc định"><FiStar size={13} color="#D97706"/></button>}
                              <button style={S.icoBtnSm} onClick={()=>handleDeleteAddr(a.id)} title="Xóa"><FiTrash2 size={13} color="#DC2626"/></button>
                            </div>
                          </div>
                          <div style={S.addrName}>{user?.full_name}</div>
                          <div style={S.addrStr}>{a.street}, {a.district}, {a.city}</div>
                          {user?.phone&&<div style={S.addrPhone}><FiPhone size={11}/> {user.phone}</div>}
                        </div>
                      ))}
                    </div>
                }
              </div>
            )}

            {tab==='password' && (
              <div style={S.card}>
                <h2 style={S.cardTitle}>Đổi mật khẩu</h2>
                <div style={{display:'flex',flexDirection:'column',gap:14}}>
                  {[{k:'old_password',l:'Mật khẩu hiện tại'},{k:'new_password',l:'Mật khẩu mới'},{k:'confirm',l:'Xác nhận mật khẩu mới'}].map(f=>(
                    <div key={f.k} style={S.field}>
                      <label style={S.lbl}><FiLock size={12}/> {f.l}</label>
                      <input type="password" style={S.inp} placeholder="••••••••" value={passForm[f.k]} onChange={e=>setPassForm({...passForm,[f.k]:e.target.value})}/>
                    </div>
                  ))}
                </div>
                <div style={S.secNote}><FiShield size={16} color="#C84B11"/><span>Mật khẩu mạnh có ít nhất 8 ký tự, bao gồm chữ hoa, số và ký tự đặc biệt.</span></div>
                <div style={S.cardFoot}><button style={S.saveBtn} onClick={handleChangePass} disabled={saving}>{saving?'Đang lưu...':'Thay đổi ngay'}</button></div>
              </div>
            )}

            {tab==='payment' && (
              <div style={S.card}>
                <h2 style={S.cardTitle}>Phương thức thanh toán</h2>
                <div style={S.empty}><FiCreditCard size={32} color="#F0D5C8"/><p>Tính năng đang được phát triển.</p></div>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

const S = {
  page:{maxWidth:1200,margin:'0 auto',padding:'40px 24px'},
  header:{display:'flex',alignItems:'center',gap:20,marginBottom:32,padding:'24px 28px',background:'white',borderRadius:20,boxShadow:'0 2px 12px rgba(200,75,17,0.06)'},
  avatar:{width:80,height:80,borderRadius:'50%',background:'linear-gradient(135deg,#C84B11,#E8601C)',color:'white',display:'flex',alignItems:'center',justifyContent:'center',fontSize:30,fontWeight:700,flexShrink:0},
  name:{fontSize:22,fontWeight:800,color:'#1A0A00',marginBottom:3},
  email:{fontSize:13,color:'#7A4A2A',marginBottom:4},
  birthday:{display:'flex',alignItems:'center',gap:5,fontSize:12,color:'#7A4A2A',marginBottom:8},
  badges:{display:'flex',alignItems:'center',gap:8},
  badge:{background:'#FDE8DC',color:'#C84B11',fontSize:11,fontWeight:700,padding:'3px 12px',borderRadius:20,letterSpacing:0.5},
  badgeLoc:{display:'flex',alignItems:'center',gap:4,fontSize:12,color:'#7A4A2A'},
  layout:{display:'grid',gridTemplateColumns:'230px 1fr',gap:20},
  sidebar:{background:'white',borderRadius:16,padding:'10px',height:'fit-content',display:'flex',flexDirection:'column',gap:2,boxShadow:'0 2px 8px rgba(0,0,0,0.04)'},
  menuItem:{display:'flex',alignItems:'center',gap:10,padding:'11px 14px',borderRadius:10,border:'none',background:'none',fontSize:13,color:'#7A4A2A',cursor:'pointer',fontWeight:500,textAlign:'left',fontFamily:'inherit',transition:'all 0.15s'},
  menuItemOn:{background:'#FDE8DC',color:'#C84B11',fontWeight:700},
  hr:{height:1,background:'#F0D5C8',margin:'6px 0'},
  logoutBtn:{display:'flex',alignItems:'center',gap:10,padding:'11px 14px',borderRadius:10,border:'none',background:'none',fontSize:13,color:'#C84B11',cursor:'pointer',fontWeight:600,textAlign:'left',fontFamily:'inherit'},
  errBox:{display:'flex',alignItems:'center',gap:8,background:'#FEE2E2',color:'#991B1B',padding:'12px 16px',borderRadius:10,fontSize:13,marginBottom:14},
  okBox:{display:'flex',alignItems:'center',gap:8,background:'#D1FAE5',color:'#065F46',padding:'12px 16px',borderRadius:10,fontSize:13,marginBottom:14},
  card:{background:'white',borderRadius:16,padding:'26px',boxShadow:'0 2px 8px rgba(0,0,0,0.04)'},
  cardTitle:{fontSize:17,fontWeight:700,color:'#1A0A00',marginBottom:18},
  cardFoot:{display:'flex',justifyContent:'flex-end',marginTop:18},
  grid2:{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14},
  field:{display:'flex',flexDirection:'column',gap:5},
  lbl:{display:'flex',alignItems:'center',gap:5,fontSize:12,fontWeight:600,color:'#7A4A2A'},
  inp:{padding:'11px 14px',borderRadius:10,border:'1.5px solid #F0D5C8',fontSize:14,outline:'none',background:'#FFF5F0',color:'#1A0A00'},
  readonlyWrap:{display:'flex',alignItems:'center',gap:10,padding:'11px 14px',borderRadius:10,border:'1.5px solid #F0D5C8',background:'#F5F5F5'},
  readonlyTag:{fontSize:11,color:'#B08070',background:'#F0D5C8',padding:'2px 8px',borderRadius:10,whiteSpace:'nowrap'},
  saveBtn:{background:'#C84B11',color:'white',border:'none',padding:'11px 26px',borderRadius:10,fontWeight:700,cursor:'pointer',fontSize:14},
  cancelBtn:{background:'none',color:'#7A4A2A',border:'1px solid #F0D5C8',padding:'11px 18px',borderRadius:10,cursor:'pointer',fontSize:14},
  addrTop:{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14},
  addBtn:{display:'flex',alignItems:'center',gap:6,background:'none',border:'none',color:'#C84B11',fontWeight:600,fontSize:13,cursor:'pointer'},
  addForm:{background:'white',borderRadius:16,padding:22,marginBottom:16,boxShadow:'0 2px 8px rgba(0,0,0,0.04)'},
  addrGrid:{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12},
  addrCard:{background:'white',borderRadius:14,padding:'16px 18px',border:'1.5px solid #F0D5C8',boxShadow:'0 1px 4px rgba(0,0,0,0.04)'},
  addrCardOn:{border:'1.5px solid #C84B11',background:'#FFFAF8'},
  addrHead:{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8},
  addrLbl:{display:'flex',alignItems:'center',gap:4,fontSize:11,fontWeight:700,color:'#7A4A2A'},
  defTag:{background:'#FDE8DC',color:'#C84B11',fontSize:10,padding:'2px 8px',borderRadius:10,fontWeight:600,marginRight:4},
  addrName:{fontWeight:600,fontSize:14,color:'#1A0A00',marginBottom:3},
  addrStr:{fontSize:12,color:'#7A4A2A',lineHeight:1.5,marginBottom:3},
  addrPhone:{display:'flex',alignItems:'center',gap:4,fontSize:12,color:'#7A4A2A'},
  icoBtnSm:{background:'none',border:'none',cursor:'pointer',padding:'2px',display:'flex',alignItems:'center'},
  secNote:{display:'flex',alignItems:'flex-start',gap:10,background:'#FFF5F0',padding:'12px 16px',borderRadius:10,fontSize:13,color:'#7A4A2A',marginTop:14,lineHeight:1.6},
  empty:{textAlign:'center',padding:'32px 0',color:'#7A4A2A',display:'flex',flexDirection:'column',alignItems:'center',gap:10,fontSize:14},
};
