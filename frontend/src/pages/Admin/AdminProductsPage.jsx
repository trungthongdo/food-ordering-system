import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiSearch, FiPlus, FiEdit2, FiTrash2,
  FiChevronLeft, FiChevronRight, FiPackage,
  FiAlertTriangle, FiXCircle, FiRefreshCw,
  FiEyeOff, FiGrid, FiShoppingCart, FiTag
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/axios';
import productService from '../../services/productService';
import { FiShoppingBag } from "react-icons/fi";

// ── Shared Sidebar ────────────────────────────────────────
export function AdminSidebar() {
  const loc = window.location.pathname;
  const { user } = useAuth();
  const links = [
    { path:'/admin',          label:'Bảng điều khiển',     icon: FiGrid },
    { path:'/admin/orders',   label:'Quản lý đơn hàng',    icon: FiShoppingBag  },
    { path:'/admin/products', label:'Quản lý thực đơn',    icon: FiPackage },
    { path:'/admin/coupons',  label:'Quản lý mã giảm giá', icon: FiTag },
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
          <div style={{fontSize:13,fontWeight:600,color:'#1A0A00'}}>Quản trị viên</div>
          <div style={{fontSize:11,color:'#7A4A2A'}}>{user?.full_name}</div>
        </div>
      </div>
      <nav style={SS.nav}>
        {links.map(({path, label, icon:Icon})=>(
          <Link key={path} to={path} style={{...SS.navItem,...(loc===path?SS.navItemOn:{})}}>
            <Icon size={15} color={loc===path?'#C84B11':'#7A4A2A'}/> {label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}

export const SS = {
  sidebar:{width:220,background:'#FFF5F0',borderRight:'1px solid #F0D5C8',minHeight:'100vh',display:'flex',flexDirection:'column',flexShrink:0},
  logo:{padding:'24px 20px 16px',borderBottom:'1px solid #F0D5C8'},
  logoTitle:{fontSize:18,fontWeight:700,color:'#C84B11'},
  logoSub:{fontSize:11,color:'#7A4A2A',marginTop:2},
  userInfo:{display:'flex',alignItems:'center',gap:10,padding:'14px 16px',borderBottom:'1px solid #F0D5C8'},
  userAvatar:{width:36,height:36,borderRadius:'50%',background:'#C84B11',color:'white',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:16},
  nav:{flex:1,padding:'12px 10px',display:'flex',flexDirection:'column',gap:3},
  navItem:{display:'flex',alignItems:'center',gap:10,padding:'10px 14px',borderRadius:10,fontSize:13,color:'#7A4A2A',fontWeight:500,textDecoration:'none',transition:'all 0.15s'},
  navItemOn:{background:'#FDE8DC',color:'#C84B11',fontWeight:700,borderRight:'3px solid #C84B11'},
};

// ── Product Modal ─────────────────────────────────────────
function ProductModal({ product, categories, onClose, onSave }) {
  const isEdit = !!product;
  const [form, setForm] = useState(product
    ? { ...product, stock_quantity: product.stock_quantity ?? 0 }
    : { category_id:'', name:'', description:'', price:'', image_url:'', stock_quantity:0, is_available:1 }
  );
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault(); setErr('');
    const qty = Number(form.stock_quantity);
    const payload = { ...form, stock_quantity: qty, is_available: qty > 0 ? Number(form.is_available) : 0 };
    setSaving(true);
    try {
      if (isEdit) await api.put(`/admin/products/${product.id}`, payload);
      else        await api.post('/admin/products', payload);
      onSave();
    } catch(e) { setErr(e.response?.data?.message || 'Có lỗi xảy ra'); }
    finally { setSaving(false); }
  };

  return (
    <div style={P.backdrop} onClick={onClose}>
      <div style={P.modal} onClick={e=>e.stopPropagation()}>
        <div style={P.header}>
          <h3 style={P.title}>{isEdit ? 'Sửa món ăn' : 'Thêm món mới'}</h3>
          <button style={P.closeBtn} onClick={onClose}><FiXCircle size={20}/></button>
        </div>
        <form onSubmit={handleSubmit} style={P.form}>
          {err && <div style={P.err}>{err}</div>}

          <div style={P.row}>
            <div style={P.fg}>
              <label style={P.lbl}>Tên món *</label>
              <input style={P.inp} value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required placeholder="Nhập tên món"/>
            </div>
            <div style={P.fg}>
              <label style={P.lbl}>Danh mục *</label>
              <select style={P.inp} value={form.category_id} onChange={e=>setForm({...form,category_id:e.target.value})} required>
                <option value="">-- Chọn danh mục --</option>
                {categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>

          <div style={P.fg}>
            <label style={P.lbl}>Mô tả</label>
            <textarea style={{...P.inp,resize:'vertical',minHeight:72}} value={form.description||''} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Nhập mô tả món ăn..."/>
          </div>

          <div style={P.row}>
            <div style={P.fg}>
              <label style={P.lbl}>Giá bán (VNĐ) *</label>
              <input type="number" style={P.inp} value={form.price} onChange={e=>setForm({...form,price:e.target.value})} required min="0" placeholder="Nhập giá bán"/>
            </div>
            <div style={P.fg}>
              <label style={P.lbl}>Số lượng kho</label>
              <input type="number" style={P.inp} value={form.stock_quantity} onChange={e=>setForm({...form,stock_quantity:Number(e.target.value)})} min="0" placeholder="Nhập số lượng"/>
              {Number(form.stock_quantity) === 0 && (
                <span style={{fontSize:11,color:'#DC2626'}}>⚠ Tự động đánh dấu hết hàng</span>
              )}
            </div>
          </div>

          <div style={P.fg}>
            <label style={P.lbl}>URL hình ảnh</label>
            <input style={P.inp} placeholder="Nhập URL hình ảnh" value={form.image_url||''} onChange={e=>setForm({...form,image_url:e.target.value})}/>
          </div>

          {isEdit && (
            <div style={P.fg}>
              <label style={P.lbl}>Trạng thái</label>
              <select style={P.inp} value={form.is_available} onChange={e=>setForm({...form,is_available:Number(e.target.value)})} disabled={Number(form.stock_quantity)===0}>
                <option value={1}>Còn hàng</option>
                <option value={0}>Ngừng phục vụ</option>
              </select>
              {Number(form.stock_quantity)===0 && <span style={{fontSize:11,color:'#DC2626'}}>Không thể bật vì stock = 0</span>}
            </div>
          )}

          <div style={P.foot}>
            <button type="button" style={P.cancelBtn} onClick={onClose}>Huỷ</button>
            <button type="submit" style={P.saveBtn} disabled={saving}>
              {saving ? 'Đang lưu...' : (isEdit ? 'Lưu thay đổi' : 'Thêm món')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Stock Modal ───────────────────────────────────────────
function StockModal({ product, onClose, onSave }) {
  const [qty, setQty] = useState(10);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const current = Number(product.stock_quantity);
  const preview = Math.max(0, current + Number(qty));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (Number(qty) === 0) { alert('Số lượng thay đổi không được là 0'); return; }
    setSaving(true);
    try {
      const res = await api.put(`/admin/products/${product.id}/stock`, { quantity_change: Number(qty), note });
      onSave();
      onClose();
    } catch (e) { alert(e.response?.data?.message || 'Lỗi cập nhật kho'); }
    finally { setSaving(false); }
  };

  return (
    <div style={P.backdrop} onClick={onClose}>
      <div style={{...P.modal,maxWidth:380}} onClick={e=>e.stopPropagation()}>
        <div style={P.header}>
          <h3 style={P.title}>Điều chỉnh kho</h3>
          <button style={P.closeBtn} onClick={onClose}><FiXCircle size={20}/></button>
        </div>
        <form onSubmit={handleSubmit} style={P.form}>
          <div style={{background:'#FFF5F0',borderRadius:10,padding:'12px 16px'}}>
            <div style={{fontWeight:600,fontSize:14,color:'#1A0A00',marginBottom:4}}>{product.name}</div>
            <div style={{fontSize:13,color:'#7A4A2A'}}>
              Tồn kho hiện tại: <strong style={{color:'#C84B11',fontSize:16}}>{current}</strong>
            </div>
          </div>

          <div style={P.fg}>
            <label style={P.lbl}>Số lượng thay đổi (+ nhập kho, − xuất kho)</label>
            <input type="number" style={P.inp} value={qty} onChange={e=>setQty(e.target.value)} required placeholder="10"/>
          </div>

          <div style={{
            display:'flex',justifyContent:'space-between',alignItems:'center',
            background: preview > 0 ? '#D1FAE5' : '#FEE2E2',
            borderRadius:10, padding:'12px 16px', fontSize:14, fontWeight:700,
            color: preview > 0 ? '#065F46' : '#991B1B',
          }}>
            <span>Tồn kho sau khi điều chỉnh:</span>
            <span style={{fontSize:20}}>{preview}</span>
          </div>
          {preview === 0 && <div style={{fontSize:12,color:'#DC2626'}}>⚠ Sản phẩm sẽ tự động đánh dấu hết hàng</div>}

          <div style={P.fg}>
            <label style={P.lbl}>Ghi chú (tuỳ chọn)</label>
            <input style={P.inp} placeholder="VD: Nhập hàng sáng thứ 2" value={note} onChange={e=>setNote(e.target.value)}/>
          </div>

          <div style={P.foot}>
            <button type="button" style={P.cancelBtn} onClick={onClose}>Huỷ</button>
            <button type="submit" style={P.saveBtn} disabled={saving}>
              {saving ? 'Đang lưu...' : 'Xác nhận'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const P = {
  backdrop:{position:'fixed',inset:0,background:'rgba(0,0,0,0.45)',zIndex:500,display:'flex',alignItems:'center',justifyContent:'center',padding:24},
  modal:{background:'white',borderRadius:16,width:'100%',maxWidth:560,maxHeight:'90vh',overflow:'auto',boxShadow:'0 20px 60px rgba(0,0,0,0.2)'},
  header:{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'20px 24px',borderBottom:'1px solid #F0D5C8',position:'sticky',top:0,background:'white',zIndex:1},
  title:{fontSize:18,fontWeight:700,color:'#1A0A00'},
  closeBtn:{background:'none',border:'none',cursor:'pointer',color:'#7A4A2A',display:'flex',padding:4},
  form:{padding:'20px 24px',display:'flex',flexDirection:'column',gap:14},
  err:{background:'#FEE2E2',color:'#991B1B',padding:'10px',borderRadius:8,fontSize:13},
  row:{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12},
  fg:{display:'flex',flexDirection:'column',gap:4},
  lbl:{fontSize:12,fontWeight:600,color:'#7A4A2A'},
  inp:{padding:'10px 12px',borderRadius:8,border:'1.5px solid #F0D5C8',fontSize:13,outline:'none',background:'#FFF5F0',color:'#1A0A00'},
  foot:{display:'flex',justifyContent:'flex-end',gap:10,marginTop:4},
  cancelBtn:{background:'none',border:'1px solid #F0D5C8',color:'#7A4A2A',padding:'10px 20px',borderRadius:8,cursor:'pointer'},
  saveBtn:{background:'#C84B11',color:'white',border:'none',padding:'10px 24px',borderRadius:8,fontWeight:700,cursor:'pointer'},
};

// ── Main Page ─────────────────────────────────────────────
export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);   // ← state cho modal thêm/sửa
  const [editProduct, setEditProduct] = useState(null);
  const [stockProduct, setStockProduct] = useState(null);
  const [showDeleted, setShowDeleted] = useState(false);
  const perPage = 8;

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get('/admin/products/all'),
        productService.getCategories(),
      ]);
      setProducts(prodRes.data.products || []);
      setCategories(catRes.data.categories || []);
    } catch {
      // fallback
      const catRes = await productService.getCategories();
      setCategories(catRes.data.categories || []);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  // Fix: mở modal thêm mới — reset editProduct về null
  const openAddModal = () => {
    setEditProduct(null);
    setShowModal(true);
  };

  // Fix: mở modal sửa
  const openEditModal = (product) => {
    setEditProduct(product);
    setShowModal(true);
  };

  // Đóng modal
  const closeModal = () => {
    setShowModal(false);
    setEditProduct(null);
  };

  const handleSave = () => {
    closeModal();
    setStockProduct(null);
    fetchData();
  };

  // Fix: xóa / ẩn sản phẩm
  const handleDelete = async (product) => {
    if (product.is_deleted) {
      // Khôi phục: bỏ is_deleted, bật lại nếu stock > 0
      if (!window.confirm(`Khôi phục món "${product.name}"?`)) return;
      await api.put(`/admin/products/${product.id}`, {
        ...product,
        is_deleted: 0,
        is_available: product.stock_quantity > 0 ? 1 : 0,
      });
    } else {
      if (!window.confirm(`Xóa món "${product.name}"?\n• Nếu chưa có trong đơn hàng nào: xóa hẳn\n• Nếu đã có trong đơn hàng: ẩn khỏi menu`)) return;
      await api.delete(`/admin/products/${product.id}`);
    }
    fetchData();
  };

  const filtered = products.filter(p => {
    if (!showDeleted && p.is_deleted) return false;
    return search === '' || p.name.toLowerCase().includes(search.toLowerCase());
  });
  const paginated = filtered.slice((page-1)*perPage, page*perPage);
  const totalPages = Math.ceil(filtered.length / perPage);

  const getStockStatus = (p) => {
    if (p.is_deleted)            return { label:'Đã ẩn',          color:'#7A4A2A', dot:'#9CA3AF', bg:'#F3F4F6' };
    if (p.stock_quantity === 0)  return { label:'Hết hàng',        color:'#DC2626', dot:'#DC2626', bg:'#FEE2E2' };
    if (p.stock_quantity <= 10)  return { label:`Sắp hết (${p.stock_quantity})`, color:'#D97706', dot:'#F59E0B', bg:'#FEF3C7' };
    return                              { label:'Còn hàng',         color:'#059669', dot:'#10B981', bg:'#D1FAE5' };
  };

  return (
    <div style={{display:'flex',minHeight:'100vh'}}>
      <AdminSidebar />

      <div style={S.content}>
        {/* Header */}
        <div style={S.header}>
          <div>
            <h1 style={S.title}>Quản lý thực đơn</h1>
            <p style={S.subtitle}>Tối ưu hoá trải nghiệm vị giác của thực khách.</p>
          </div>
          <div style={{display:'flex',alignItems:'center',gap:10}}>
            <div style={S.searchBox}>
              <FiSearch size={14} color="#B08070"/>
              <input placeholder="Tìm kiếm món ăn..." value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}} style={S.searchInput}/>
            </div>
            {/* Nút lọc món đã ẩn */}
            <button
              style={{...S.iconBtn,...(showDeleted?{background:'#FDE8DC',color:'#C84B11',borderColor:'#C84B11'}:{})}}
              onClick={()=>setShowDeleted(!showDeleted)}
              title="Hiện/ẩn món đã bị ẩn"
            >
              <FiEyeOff size={15}/>
            </button>
            {/* Nút thêm mới — FIX: gọi openAddModal */}
            <button style={S.addBtn} onClick={openAddModal}>
              <FiPlus size={14}/> Thêm món mới
            </button>
          </div>
        </div>

        {/* Stats */}
        <div style={S.statsRow}>
          {[
            { Icon:FiPackage,       label:'Tổng món',    value:products.filter(p=>!p.is_deleted).length,                                  color:'#C84B11', bg:'#FDE8DC' },
            { Icon:FiAlertTriangle, label:'Sắp hết hàng',value:products.filter(p=>!p.is_deleted&&p.stock_quantity>0&&p.stock_quantity<=10).length, color:'#D97706', bg:'#FEF3C7' },
            { Icon:FiXCircle,       label:'Hết hàng',    value:products.filter(p=>!p.is_deleted&&p.stock_quantity===0).length,             color:'#DC2626', bg:'#FEE2E2' },
            { Icon:FiEyeOff,        label:'Đã ẩn',       value:products.filter(p=>p.is_deleted).length,                                   color:'#7A4A2A', bg:'#F3F4F6' },
          ].map(({Icon,label,value,color,bg},i)=>(
            <div key={i} style={S.statCard}>
              <div style={{...S.statIcon,background:bg}}><Icon size={20} color={color}/></div>
              <div><div style={S.statLabel}>{label}</div><div style={{...S.statValue,color}}>{value}</div></div>
            </div>
          ))}
        </div>

        {/* Table */}
        <div style={S.tableWrap}>
          <table style={S.table}>
            <thead>
              <tr style={S.thead}>
                {['MÓN ĂN','DANH MỤC','GIÁ BÁN','TRẠNG THÁI KHO','THAO TÁC'].map(h=>(
                  <th key={h} style={S.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading
                ? <tr><td colSpan={5} style={{textAlign:'center',padding:40,color:'#7A4A2A'}}>Đang tải...</td></tr>
                : paginated.length === 0
                  ? <tr><td colSpan={5} style={{textAlign:'center',padding:40,color:'#7A4A2A'}}>Không tìm thấy món nào</td></tr>
                  : paginated.map(product=>{
                    const stock = getStockStatus(product);
                    return (
                      <tr key={product.id} style={{...S.tr,...(product.is_deleted?{opacity:0.5,background:'#FAFAFA'}:{})}}>
                        <td style={S.td}>
                          <div style={S.productCell}>
                            <div style={S.productImg}>
                              {product.image_url
                                ? <img src={product.image_url} alt={product.name} style={{width:'100%',height:'100%',objectFit:'cover',borderRadius:10}}/>
                                : <span style={{fontSize:22}}>🍜</span>
                              }
                            </div>
                            <div>
                              <div style={S.productName}>{product.name}</div>
                              <div style={S.productId}>ID: #{String(product.id).padStart(4,'0')}</div>
                            </div>
                          </div>
                        </td>
                        <td style={S.td}>
                          <span style={S.catBadge}>{product.category_name}</span>
                        </td>
                        <td style={S.td}>
                          <span style={S.price}>{Number(product.price).toLocaleString('vi-VN')}đ</span>
                        </td>
                        <td style={S.td}>
                          <div style={{display:'flex',flexDirection:'column',gap:6,alignItems:'flex-start'}}>
                            <div style={{display:'flex',alignItems:'center',gap:6}}>
                              <span style={{width:8,height:8,borderRadius:'50%',background:stock.dot,flexShrink:0}}/>
                              <span style={{color:stock.color,fontSize:13,fontWeight:600}}>{stock.label}</span>
                            </div>
                            {!product.is_deleted && (
                              <button style={S.stockBtn} onClick={()=>setStockProduct(product)}>
                                <FiRefreshCw size={11}/> Điều chỉnh kho
                              </button>
                            )}
                          </div>
                        </td>
                        <td style={S.td}>
                          <div style={{display:'flex',gap:8}}>
                            {!product.is_deleted && (
                              <button style={S.editBtn} onClick={()=>openEditModal(product)} title="Sửa">
                                <FiEdit2 size={14}/>
                              </button>
                            )}
                            {/* Fix: nút khôi phục / xóa */}
                            <button
                              style={product.is_deleted ? S.restoreBtn : S.deleteBtn}
                              onClick={()=>handleDelete(product)}
                              title={product.is_deleted ? 'Khôi phục' : 'Xóa / Ẩn'}
                            >
                              {product.is_deleted ? <FiRefreshCw size={14}/> : <FiTrash2 size={14}/>}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
              }
            </tbody>
          </table>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={S.pagination}>
              <span style={{fontSize:13,color:'#7A4A2A'}}>Hiển thị {paginated.length} / {filtered.length} món</span>
              <div style={{display:'flex',gap:6}}>
                <button style={S.pageBtn} onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1}>
                  <FiChevronLeft size={16}/>
                </button>
                {Array.from({length:Math.min(totalPages,5)},(_,i)=>i+1).map(p=>(
                  <button key={p} style={{...S.pageBtn,...(p===page?S.pageBtnOn:{})}} onClick={()=>setPage(p)}>{p}</button>
                ))}
                <button style={S.pageBtn} onClick={()=>setPage(p=>Math.min(totalPages,p+1))} disabled={page===totalPages}>
                  <FiChevronRight size={16}/>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* FAB — cũng gọi openAddModal */}
        <button style={S.fab} onClick={openAddModal} title="Thêm món mới">
          <FiPlus size={24}/>
        </button>
      </div>

      {/* Modals */}
      {showModal && (
        <ProductModal
          product={editProduct}
          categories={categories}
          onClose={closeModal}
          onSave={handleSave}
        />
      )}
      {stockProduct && (
        <StockModal
          product={stockProduct}
          onClose={()=>setStockProduct(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

const S = {
  content:{flex:1,padding:'32px 36px',background:'#FAF7F4',overflowY:'auto',position:'relative'},
  header:{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:24},
  title:{fontSize:28,color:'#1A0A00',marginBottom:4},
  subtitle:{fontSize:13,color:'#7A4A2A'},
  searchBox:{display:'flex',alignItems:'center',gap:8,background:'white',border:'1px solid #F0D5C8',borderRadius:10,padding:'10px 16px',width:260},
  searchInput:{border:'none',outline:'none',fontSize:13,background:'transparent',flex:1},
  iconBtn:{width:40,height:40,borderRadius:10,border:'1px solid #F0D5C8',background:'white',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',color:'#7A4A2A'},
  addBtn:{display:'inline-flex',alignItems:'center',gap:6,background:'#C84B11',color:'white',border:'none',padding:'10px 18px',borderRadius:10,fontWeight:700,cursor:'pointer',fontSize:13},
  statsRow:{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16,marginBottom:24},
  statCard:{background:'white',borderRadius:14,padding:'18px 20px',display:'flex',alignItems:'center',gap:14,boxShadow:'0 2px 8px rgba(0,0,0,0.04)'},
  statIcon:{width:48,height:48,borderRadius:12,display:'flex',alignItems:'center',justifyContent:'center'},
  statLabel:{fontSize:12,color:'#7A4A2A',marginBottom:4},
  statValue:{fontSize:24,fontWeight:800},
  tableWrap:{background:'white',borderRadius:16,overflow:'hidden',boxShadow:'0 2px 8px rgba(0,0,0,0.05)'},
  table:{width:'100%',borderCollapse:'collapse'},
  thead:{background:'#FFF5F0'},
  th:{padding:'14px 16px',fontSize:11,color:'#7A4A2A',fontWeight:700,textAlign:'left',letterSpacing:0.5,borderBottom:'1px solid #F0D5C8'},
  tr:{borderBottom:'1px solid #F9F0EB'},
  td:{padding:'14px 16px',verticalAlign:'middle'},
  productCell:{display:'flex',alignItems:'center',gap:12},
  productImg:{width:52,height:52,borderRadius:10,background:'#FFF5F0',flexShrink:0,overflow:'hidden',display:'flex',alignItems:'center',justifyContent:'center'},
  productName:{fontSize:14,fontWeight:600,color:'#1A0A00',marginBottom:2},
  productId:{fontSize:11,color:'#7A4A2A'},
  catBadge:{background:'#FDE8DC',color:'#C84B11',padding:'4px 12px',borderRadius:20,fontSize:12,fontWeight:600},
  price:{fontWeight:700,fontSize:14,color:'#C84B11'},
  stockBtn:{display:'inline-flex',alignItems:'center',gap:4,background:'#FFF5F0',border:'1px solid #F0D5C8',color:'#7A4A2A',padding:'4px 10px',borderRadius:6,fontSize:11,fontWeight:600,cursor:'pointer'},
  editBtn:{width:34,height:34,borderRadius:8,border:'1px solid #F0D5C8',background:'white',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',color:'#7A4A2A'},
  deleteBtn:{width:34,height:34,borderRadius:8,border:'1px solid #FEE2E2',background:'#FEF2F2',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',color:'#DC2626'},
  restoreBtn:{width:34,height:34,borderRadius:8,border:'1px solid #D1FAE5',background:'#ECFDF5',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',color:'#059669'},
  pagination:{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'16px 20px',borderTop:'1px solid #F0D5C8'},
  pageBtn:{width:36,height:36,borderRadius:'50%',border:'1px solid #F0D5C8',background:'white',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',fontSize:13,color:'#7A4A2A'},
  pageBtnOn:{background:'#C84B11',color:'white',border:'1px solid #C84B11',fontWeight:700},
  fab:{position:'fixed',bottom:32,right:36,width:52,height:52,borderRadius:'50%',background:'#C84B11',color:'white',border:'none',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',boxShadow:'0 4px 16px rgba(200,75,17,0.4)',zIndex:100},
};
