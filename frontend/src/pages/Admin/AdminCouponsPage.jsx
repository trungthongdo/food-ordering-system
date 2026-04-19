import { useState, useEffect } from 'react';
import {
  FiTag, FiPlus, FiEdit2, FiTrash2,
  FiToggleLeft, FiToggleRight,
  FiPercent, FiDollarSign, FiXCircle
} from 'react-icons/fi';
import { AdminSidebar } from './AdminProductsPage';
import api from '../../services/axios';

// ── Modal thêm / sửa mã ──────────────────────────────────
function CouponModal({ coupon, onClose, onSave }) {
  const isEdit = !!coupon;
  const [form, setForm] = useState(coupon ? {
    ...coupon,
    expires_at: coupon.expires_at ? coupon.expires_at.slice(0,10) : '',
  } : {
    code:'', description:'', discount_type:'percent', discount_value:'',
    min_order:'0', max_uses:'', expires_at:'', is_active:1,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    setSaving(true);
    try {
      if (isEdit) await api.put(`/coupons/admin/${coupon.id}`, form);
      else        await api.post('/coupons/admin', form);
      onSave();
    } catch(err) { setError(err.response?.data?.message || 'Lỗi'); }
    finally { setSaving(false); }
  };

  return (
    <div style={M.backdrop} onClick={onClose}>
      <div style={M.modal} onClick={e=>e.stopPropagation()}>
        <div style={M.header}>
          <h3 style={M.title}>{isEdit ? 'Sửa mã giảm giá' : 'Thêm mã giảm giá mới'}</h3>
          <button style={M.closeBtn} onClick={onClose}><FiXCircle size={20}/></button>
        </div>
        <form onSubmit={handleSubmit} style={M.form}>
          {error && <div style={M.err}>{error}</div>}

          <div style={M.row}>
            <div style={M.fg}>
              <label style={M.lbl}>Mã code *</label>
              <input
                style={{...M.inp,fontFamily:'monospace',textTransform:'uppercase',letterSpacing:1}}
                value={form.code}
                onChange={e=>setForm({...form,code:e.target.value.toUpperCase()})}
                placeholder="VD: WELCOME30"
                required
                disabled={isEdit}
              />
            </div>
            <div style={M.fg}>
              <label style={M.lbl}>Loại giảm *</label>
              <select style={M.inp} value={form.discount_type} onChange={e=>setForm({...form,discount_type:e.target.value})}>
                <option value="percent">% Phần trăm</option>
                <option value="fixed">Số tiền cố định (VNĐ)</option>
              </select>
            </div>
          </div>

          <div style={M.row}>
            <div style={M.fg}>
              <label style={M.lbl}>Giá trị giảm * {form.discount_type==='percent'?'(%)':'(đ)'}</label>
              <input type="number" style={M.inp} value={form.discount_value} onChange={e=>setForm({...form,discount_value:e.target.value})} required min="1" placeholder={form.discount_type==='percent'?'30':'50000'}/>
            </div>
            <div style={M.fg}>
              <label style={M.lbl}>Đơn tối thiểu (đ)</label>
              <input type="number" style={M.inp} value={form.min_order} onChange={e=>setForm({...form,min_order:e.target.value})} min="0" placeholder="0"/>
            </div>
          </div>

          <div style={M.fg}>
            <label style={M.lbl}>Mô tả</label>
            <input style={M.inp} value={form.description||''} onChange={e=>setForm({...form,description:e.target.value})} placeholder="VD: Giảm 30% cho đơn hàng đầu tiên"/>
          </div>

          <div style={M.row}>
            <div style={M.fg}>
              <label style={M.lbl}>Số lượt tối đa</label>
              <input type="number" style={M.inp} value={form.max_uses||''} onChange={e=>setForm({...form,max_uses:e.target.value})} min="1" placeholder="Không giới hạn"/>
            </div>
            <div style={M.fg}>
              <label style={M.lbl}>Ngày hết hạn</label>
              <input type="date" style={M.inp} value={form.expires_at||''} onChange={e=>setForm({...form,expires_at:e.target.value})} min={new Date().toISOString().slice(0,10)}/>
            </div>
          </div>

          {isEdit && (
            <div style={M.fg}>
              <label style={M.lbl}>Trạng thái</label>
              <select style={M.inp} value={form.is_active} onChange={e=>setForm({...form,is_active:Number(e.target.value)})}>
                <option value={1}>Đang hoạt động</option>
                <option value={0}>Tạm dừng</option>
              </select>
            </div>
          )}

          <div style={M.foot}>
            <button type="button" style={M.cancelBtn} onClick={onClose}>Huỷ</button>
            <button type="submit" style={M.saveBtn} disabled={saving}>
              {saving ? 'Đang lưu...' : (isEdit ? 'Lưu thay đổi' : 'Tạo mã')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const M = {
  backdrop:{position:'fixed',inset:0,background:'rgba(0,0,0,0.4)',zIndex:500,display:'flex',alignItems:'center',justifyContent:'center',padding:24},
  modal:{background:'white',borderRadius:16,width:'100%',maxWidth:520,boxShadow:'0 20px 60px rgba(0,0,0,0.2)',overflow:'auto',maxHeight:'90vh'},
  header:{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'20px 24px',borderBottom:'1px solid #F0D5C8'},
  title:{fontSize:18,fontWeight:700,color:'#1A0A00'},
  closeBtn:{background:'none',border:'none',cursor:'pointer',color:'#7A4A2A',display:'flex'},
  form:{padding:'20px 24px',display:'flex',flexDirection:'column',gap:14},
  err:{background:'#FEE2E2',color:'#991B1B',padding:'10px 12px',borderRadius:8,fontSize:13},
  row:{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12},
  fg:{display:'flex',flexDirection:'column',gap:5},
  lbl:{fontSize:12,fontWeight:600,color:'#7A4A2A'},
  inp:{padding:'10px 12px',borderRadius:8,border:'1.5px solid #F0D5C8',fontSize:13,outline:'none',background:'#FFF5F0'},
  foot:{display:'flex',justifyContent:'flex-end',gap:10,marginTop:4},
  cancelBtn:{background:'none',border:'1px solid #F0D5C8',color:'#7A4A2A',padding:'10px 20px',borderRadius:8,cursor:'pointer'},
  saveBtn:{background:'#C84B11',color:'white',border:'none',padding:'10px 24px',borderRadius:8,fontWeight:700,cursor:'pointer'},
};

// ── Main Page ─────────────────────────────────────────────
export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editCoupon, setEditCoupon] = useState(null);

  const fetchCoupons = () => {
    setLoading(true);
    api.get('/coupons/admin/list').then(r => setCoupons(r.data.coupons)).finally(() => setLoading(false));
  };
  useEffect(() => { fetchCoupons(); }, []);

  const handleDelete = async (id, code) => {
    if (!window.confirm(`Xóa mã "${code}"? Không thể hoàn tác.`)) return;
    await api.delete(`/coupons/admin/${id}`);
    fetchCoupons();
  };

  const handleToggle = async (c) => {
    await api.put(`/coupons/admin/${c.id}`, { ...c, is_active: c.is_active ? 0 : 1, expires_at: c.expires_at ? c.expires_at.slice(0,10) : '' });
    fetchCoupons();
  };

  const handleSave = () => { setShowModal(false); setEditCoupon(null); fetchCoupons(); };

  const isExpired = (c) => c.expires_at && new Date(c.expires_at) < new Date();
  const isExhausted = (c) => c.max_uses && c.used_count >= c.max_uses;

  return (
    <div style={{display:'flex',minHeight:'100vh'}}>
      <AdminSidebar />
      <div style={S.content}>
        {/* Header */}
        <div style={S.header}>
          <div>
            <h1 style={S.title}>Quản lý mã giảm giá</h1>
            <p style={S.subtitle}>Tạo và quản lý phiếu ưu đãi cho khách hàng.</p>
          </div>
          <button style={S.addBtn} onClick={() => { setEditCoupon(null); setShowModal(true); }}>
            <FiPlus size={14}/> Thêm mã mới
          </button>
        </div>

        {/* Stats */}
        <div style={S.statsRow}>
          {[
            { label:'Tổng mã',          value:coupons.length,                                                         color:'#C84B11', bg:'#FDE8DC' },
            { label:'Đang hoạt động',   value:coupons.filter(c=>c.is_active&&!isExpired(c)&&!isExhausted(c)).length,  color:'#059669', bg:'#D1FAE5' },
            { label:'Hết hạn / lượt',   value:coupons.filter(c=>isExpired(c)||isExhausted(c)).length,                 color:'#DC2626', bg:'#FEE2E2' },
            { label:'Tổng lượt dùng',   value:coupons.reduce((s,c)=>s+c.used_count,0),                                color:'#7C3AED', bg:'#EDE9FE' },
          ].map((s,i)=>(
            <div key={i} style={S.statCard}>
              <div style={{...S.statDot,background:s.bg}}><FiTag size={16} color={s.color}/></div>
              <div>
                <div style={S.statLabel}>{s.label}</div>
                <div style={{...S.statValue,color:s.color}}>{s.value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Table */}
        <div style={S.tableWrap}>
          <table style={S.table}>
            <thead>
              <tr style={S.thead}>
                {['MÃ CODE','LOẠI GIẢM','ĐƠN TỐI THIỂU','HẠN SỬ DỤNG','LƯỢT DÙNG','TRẠNG THÁI','THAO TÁC'].map(h=>(
                  <th key={h} style={S.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading
                ? <tr><td colSpan={7} style={{textAlign:'center',padding:40,color:'#7A4A2A'}}>Đang tải...</td></tr>
                : coupons.length === 0
                  ? <tr><td colSpan={7} style={{textAlign:'center',padding:40,color:'#7A4A2A'}}>Chưa có mã giảm giá nào</td></tr>
                  : coupons.map(c => {
                    const expired   = isExpired(c);
                    const exhausted = isExhausted(c);
                    const inactive  = !c.is_active || expired || exhausted;
                    const isPercent = c.discount_type === 'percent';
                    return (
                      <tr key={c.id} style={{...S.tr,...(inactive?{opacity:0.65}:{})}}>
                        <td style={S.td}>
                          <div style={S.codeCell}>
                            <div style={{...S.codeIcon,...(isPercent?S.codeIconO:S.codeIconP)}}>
                              {isPercent ? <FiPercent size={12} color="white"/> : <FiDollarSign size={12} color="white"/>}
                            </div>
                            <div>
                              <div style={S.codeTxt}>{c.code}</div>
                              <div style={S.codeDesc}>{c.description || '—'}</div>
                            </div>
                          </div>
                        </td>
                        <td style={S.td}>
                          <span style={{...S.discBadge,...(isPercent?S.discO:S.discP)}}>
                            {isPercent ? `${c.discount_value}%` : `${Number(c.discount_value).toLocaleString('vi-VN')}đ`}
                          </span>
                        </td>
                        <td style={{...S.td,fontSize:13,color:'#7A4A2A'}}>
                          {c.min_order>0 ? `${Number(c.min_order).toLocaleString('vi-VN')}đ` : 'Không'}
                        </td>
                        <td style={{...S.td,fontSize:12,color:expired?'#DC2626':'#7A4A2A'}}>
                          {c.expires_at ? new Date(c.expires_at).toLocaleDateString('vi-VN') : '∞'}
                          {expired && <div style={{fontSize:10,color:'#DC2626',fontWeight:600}}>Đã hết hạn</div>}
                        </td>
                        <td style={S.td}>
                          <div style={{fontSize:13,color:'#1A0A00',fontWeight:600}}>{c.used_count}{c.max_uses?`/${c.max_uses}`:''}</div>
                          {c.collected_count>0 && <div style={{fontSize:11,color:'#7C3AED'}}>{c.collected_count} đã nhận</div>}
                        </td>
                        <td style={S.td}>
                          <button
                            style={{...S.toggleBtn,...(c.is_active&&!expired&&!exhausted?S.toggleOn:S.toggleOff)}}
                            onClick={()=>handleToggle(c)}
                            disabled={expired||exhausted}
                          >
                            {c.is_active&&!expired&&!exhausted
                              ? <><FiToggleRight size={14}/> Hoạt động</>
                              : <><FiToggleLeft size={14}/> {expired?'Hết hạn':exhausted?'Hết lượt':'Tắt'}</>
                            }
                          </button>
                        </td>
                        <td style={S.td}>
                          <div style={{display:'flex',gap:8}}>
                            <button style={S.editBtn} onClick={()=>{setEditCoupon(c);setShowModal(true);}}>
                              <FiEdit2 size={13}/>
                            </button>
                            <button style={S.delBtn} onClick={()=>handleDelete(c.id,c.code)}>
                              <FiTrash2 size={13}/>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
              }
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <CouponModal
          coupon={editCoupon}
          onClose={() => { setShowModal(false); setEditCoupon(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

const S = {
  content:{flex:1,padding:'32px 36px',background:'#FAF7F4',overflowY:'auto'},
  header:{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:24},
  title:{fontSize:26,fontWeight:800,color:'#1A0A00',marginBottom:4},
  subtitle:{fontSize:13,color:'#7A4A2A'},
  addBtn:{display:'inline-flex',alignItems:'center',gap:6,background:'#C84B11',color:'white',border:'none',padding:'10px 20px',borderRadius:10,fontWeight:700,cursor:'pointer',fontSize:13},
  statsRow:{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:14,marginBottom:24},
  statCard:{background:'white',borderRadius:14,padding:'16px 18px',display:'flex',alignItems:'center',gap:12,boxShadow:'0 2px 8px rgba(0,0,0,0.04)'},
  statDot:{width:40,height:40,borderRadius:10,display:'flex',alignItems:'center',justifyContent:'center'},
  statLabel:{fontSize:12,color:'#7A4A2A',marginBottom:2},
  statValue:{fontSize:22,fontWeight:800},
  tableWrap:{background:'white',borderRadius:16,overflow:'hidden',boxShadow:'0 2px 8px rgba(0,0,0,0.04)'},
  table:{width:'100%',borderCollapse:'collapse'},
  thead:{background:'#FFF5F0'},
  th:{padding:'12px 16px',fontSize:11,color:'#7A4A2A',fontWeight:700,textAlign:'left',letterSpacing:0.5,borderBottom:'1px solid #F0D5C8'},
  tr:{borderBottom:'1px solid #F9F0EB'},
  td:{padding:'13px 16px',verticalAlign:'middle'},
  codeCell:{display:'flex',alignItems:'center',gap:10},
  codeIcon:{width:28,height:28,borderRadius:8,display:'flex',alignItems:'center',justifyContent:'center'},
  codeIconO:{background:'linear-gradient(135deg,#C84B11,#E8601C)'},
  codeIconP:{background:'linear-gradient(135deg,#7C3AED,#A78BFA)'},
  codeTxt:{fontFamily:'monospace',fontWeight:800,fontSize:14,color:'#1A0A00',letterSpacing:1},
  codeDesc:{fontSize:11,color:'#7A4A2A',marginTop:1},
  discBadge:{padding:'4px 12px',borderRadius:20,fontSize:12,fontWeight:700},
  discO:{background:'#FDE8DC',color:'#C84B11'},
  discP:{background:'#EDE9FE',color:'#7C3AED'},
  toggleBtn:{display:'inline-flex',alignItems:'center',gap:5,padding:'5px 12px',borderRadius:20,border:'none',cursor:'pointer',fontSize:11,fontWeight:600},
  toggleOn:{background:'#D1FAE5',color:'#065F46'},
  toggleOff:{background:'#F5F5F5',color:'#7A4A2A',cursor:'default'},
  editBtn:{width:32,height:32,borderRadius:8,border:'1px solid #F0D5C8',background:'white',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',color:'#7A4A2A'},
  delBtn:{width:32,height:32,borderRadius:8,border:'1px solid #FEE2E2',background:'#FEF2F2',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',color:'#DC2626'},
};
