import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiMapPin, FiPlus, FiCheck, FiCreditCard,
  FiSmartphone, FiDollarSign, FiShoppingBag,
  FiUser, FiPhone, FiLock, FiTag, FiAlertCircle,
  FiChevronRight, FiX, FiCheckCircle, FiPercent,
  FiGift, FiClock
} from 'react-icons/fi';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import cartService from '../../services/cartService';
import orderService from '../../services/orderService';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/axios';

// ── Voucher Picker Modal (giống Shopee) ─────────────────────
function VoucherModal({ onClose, onApply, subtotal, currentCoupon }) {
  const [myCoupons, setMyCoupons] = useState([]);
  const [allCoupons, setAllCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('my');
  const [selected, setSelected] = useState(currentCoupon);
  const [manualCode, setManualCode] = useState('');
  const [manualError, setManualError] = useState('');
  const [manualLoading, setManualLoading] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/coupons/my'),
      api.get('/coupons'),
    ]).then(([myRes, allRes]) => {
      setMyCoupons(myRes.data.coupons);
      setAllCoupons(allRes.data.coupons);
    }).finally(() => setLoading(false));
  }, []);

  const handleManual = async () => {
    if (!manualCode.trim()) return;
    setManualError('');
    setManualLoading(true);
    try {
      const res = await api.post('/coupons/validate', {
        code: manualCode.trim().toUpperCase(),
        order_total: subtotal,
      });
      setSelected(res.data);
      setManualCode('');
    } catch (err) {
      setManualError(err.response?.data?.message || 'Mã không hợp lệ');
    } finally {
      setManualLoading(false);
    }
  };

  const handleSelectCoupon = async (coupon) => {
    // Nếu đang chọn lại cái đã chọn → bỏ chọn
    if (selected?.coupon?.code === coupon.code) {
      setSelected(null);
      return;
    }
    try {
      const res = await api.post('/coupons/validate', {
        code: coupon.code,
        order_total: subtotal,
      });
      setSelected(res.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Mã không áp dụng được');
    }
  };

  const isExpiringSoon = (c) => c.expires_at &&
    (new Date(c.expires_at) - new Date()) < 3 * 24 * 60 * 60 * 1000;

  const displayList = tab === 'my' ? myCoupons : allCoupons;

  return (
    <div style={M.backdrop} onClick={onClose}>
      <div style={M.modal} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={M.header}>
          <h3 style={M.title}><FiTag size={16} color="#C84B11"/> Chọn mã giảm giá</h3>
          <button style={M.closeBtn} onClick={onClose}><FiX size={20}/></button>
        </div>

        {/* Manual input */}
        <div style={M.inputRow}>
          <input
            type="text"
            placeholder="Nhập mã giảm giá..."
            style={M.codeInput}
            value={manualCode}
            onChange={e => setManualCode(e.target.value.toUpperCase())}
            onKeyDown={e => e.key === 'Enter' && handleManual()}
          />
          <button style={M.applyBtn} onClick={handleManual} disabled={manualLoading}>
            {manualLoading ? 'Đang kiểm tra...' : 'Áp dụng'}
          </button>
        </div>
        {manualError && <div style={M.manualErr}><FiAlertCircle size={12}/> {manualError}</div>}

        {/* Tabs */}
        <div style={M.tabs}>
          <button style={{...M.tab,...(tab==='my'?M.tabOn:{})}} onClick={() => setTab('my')}>
            Mã của tôi ({myCoupons.length})
          </button>
          <button style={{...M.tab,...(tab==='all'?M.tabOn:{})}} onClick={() => setTab('all')}>
            Tất cả mã
          </button>
        </div>

        {/* Voucher list */}
        <div style={M.list}>
          {loading ? (
            <div style={M.loading}>Đang tải...</div>
          ) : displayList.length === 0 ? (
            <div style={M.empty}>
              <FiGift size={32} color="#F0D5C8"/>
              <p>{tab === 'my' ? 'Bạn chưa có mã nào. Hãy vào kho ưu đãi để nhận!' : 'Không có mã nào.'}</p>
            </div>
          ) : displayList.map(coupon => {
            const isSelected = selected?.coupon?.code === coupon.code;
            const isPercent = coupon.discount_type === 'percent';
            const canUse = subtotal >= coupon.min_order;
            const expiring = isExpiringSoon(coupon);

            return (
              <div
                key={coupon.id}
                style={{
                  ...M.couponItem,
                  ...(isSelected ? M.couponItemOn : {}),
                  ...(!canUse ? M.couponItemDisabled : {}),
                }}
                onClick={() => canUse && handleSelectCoupon(coupon)}
              >
                {/* Left color block */}
                <div style={{
                  ...M.couponLeft,
                  ...(isPercent ? M.couponLeftOrange : M.couponLeftPurple),
                  ...(!canUse ? { opacity: 0.5 } : {}),
                }}>
                  {isPercent
                    ? <><FiPercent size={18} color="white"/><span style={M.couponVal}>{coupon.discount_value}%</span></>
                    : <><FiTag size={18} color="white"/><span style={M.couponVal}>{(coupon.discount_value/1000).toFixed(0)}K</span></>
                  }
                </div>

                {/* Right info */}
                <div style={M.couponRight}>
                  <div style={M.couponCode}>{coupon.code}</div>
                  <div style={M.couponDesc}>
                    {isPercent
                      ? `Giảm ${coupon.discount_value}%`
                      : `Giảm ${Number(coupon.discount_value).toLocaleString('vi-VN')}đ`
                    }
                    {coupon.min_order > 0 && ` • Đơn từ ${Number(coupon.min_order).toLocaleString('vi-VN')}đ`}
                  </div>
                  <div style={M.couponMeta}>
                    {expiring && (
                      <span style={M.expiringTag}><FiClock size={10}/> Sắp hết hạn</span>
                    )}
                    {coupon.expires_at && (
                      <span style={M.expiryText}>HSD: {new Date(coupon.expires_at).toLocaleDateString('vi-VN')}</span>
                    )}
                    {!canUse && (
                      <span style={M.cantUseTag}>Chưa đủ điều kiện</span>
                    )}
                  </div>
                </div>

                {/* Check or discount preview */}
                <div style={M.couponAction}>
                  {isSelected ? (
                    <div style={M.checkIcon}><FiCheck size={14} color="white"/></div>
                  ) : canUse ? (
                    <div style={M.radioCircle}/>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div style={M.footer}>
          {selected && (
            <div style={M.selectedPreview}>
              <FiCheckCircle size={14} color="#059669"/>
              <span>{selected.message}</span>
            </div>
          )}
          <div style={M.footerBtns}>
            <button style={M.cancelBtn} onClick={() => { setSelected(null); onApply(null); onClose(); }}>
              Bỏ chọn
            </button>
            <button
              style={M.confirmBtn}
              onClick={() => { onApply(selected); onClose(); }}
            >
              {selected ? 'Xác nhận' : 'Đóng'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const M = {
  backdrop:{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',zIndex:500,display:'flex',alignItems:'center',justifyContent:'center',padding:16},
  modal:{background:'white',borderRadius:16,width:'100%',maxWidth:480,maxHeight:'85vh',display:'flex',flexDirection:'column',boxShadow:'0 20px 60px rgba(0,0,0,0.25)',overflow:'hidden'},
  header:{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'18px 20px',borderBottom:'1px solid #F0D5C8',flexShrink:0},
  title:{display:'flex',alignItems:'center',gap:8,fontSize:17,fontWeight:700,color:'#1A0A00'},
  closeBtn:{background:'none',border:'none',cursor:'pointer',color:'#7A4A2A',display:'flex',padding:4},
  inputRow:{display:'flex',gap:10,padding:'14px 20px 0',flexShrink:0},
  codeInput:{flex:1,padding:'10px 14px',borderRadius:8,border:'1.5px solid #F0D5C8',fontSize:13,outline:'none',fontFamily:'monospace',letterSpacing:1,textTransform:'uppercase'},
  applyBtn:{background:'#1A0A00',color:'white',border:'none',padding:'10px 18px',borderRadius:8,fontWeight:700,cursor:'pointer',fontSize:13,whiteSpace:'nowrap'},
  manualErr:{display:'flex',alignItems:'center',gap:5,padding:'6px 20px',fontSize:12,color:'#DC2626'},
  tabs:{display:'flex',gap:0,padding:'12px 20px 0',flexShrink:0},
  tab:{flex:1,padding:'9px',border:'none',background:'none',fontSize:13,cursor:'pointer',fontWeight:500,color:'#7A4A2A',borderBottom:'2px solid #F0D5C8'},
  tabOn:{color:'#C84B11',borderBottom:'2px solid #C84B11',fontWeight:700},
  list:{flex:1,overflowY:'auto',padding:'8px 0'},
  loading:{textAlign:'center',padding:40,color:'#7A4A2A'},
  empty:{textAlign:'center',padding:'32px 20px',color:'#7A4A2A',display:'flex',flexDirection:'column',alignItems:'center',gap:10,fontSize:13},
  couponItem:{display:'flex',alignItems:'center',cursor:'pointer',transition:'background 0.15s',borderBottom:'1px solid #F9F0EB'},
  couponItemOn:{background:'#FFF8F5'},
  couponItemDisabled:{cursor:'default',background:'#FAFAFA'},
  couponLeft:{width:76,flexShrink:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:3,padding:'16px 8px',alignSelf:'stretch'},
  couponLeftOrange:{background:'linear-gradient(135deg,#C84B11,#E8601C)'},
  couponLeftPurple:{background:'linear-gradient(135deg,#7C3AED,#A78BFA)'},
  couponVal:{fontSize:12,fontWeight:900,color:'white'},
  couponRight:{flex:1,padding:'12px 14px'},
  couponCode:{fontFamily:'monospace',fontWeight:800,fontSize:14,color:'#1A0A00',letterSpacing:1,marginBottom:3},
  couponDesc:{fontSize:12,color:'#7A4A2A',lineHeight:1.4,marginBottom:4},
  couponMeta:{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'},
  expiringTag:{display:'inline-flex',alignItems:'center',gap:3,background:'#FEF3C7',color:'#92400E',fontSize:10,fontWeight:600,padding:'2px 6px',borderRadius:10},
  expiryText:{fontSize:11,color:'#B08070'},
  cantUseTag:{fontSize:10,color:'#DC2626',background:'#FEE2E2',padding:'2px 8px',borderRadius:10,fontWeight:600},
  couponAction:{padding:'0 16px',flexShrink:0},
  checkIcon:{width:22,height:22,borderRadius:'50%',background:'#C84B11',display:'flex',alignItems:'center',justifyContent:'center'},
  radioCircle:{width:20,height:20,borderRadius:'50%',border:'2px solid #F0D5C8'},
  footer:{borderTop:'1px solid #F0D5C8',padding:'14px 20px',flexShrink:0},
  selectedPreview:{display:'flex',alignItems:'center',gap:6,fontSize:13,color:'#059669',fontWeight:600,marginBottom:10},
  footerBtns:{display:'flex',gap:10},
  cancelBtn:{flex:1,background:'none',border:'1.5px solid #F0D5C8',color:'#7A4A2A',padding:'11px',borderRadius:10,fontWeight:600,cursor:'pointer',fontSize:14},
  confirmBtn:{flex:2,background:'#C84B11',color:'white',border:'none',padding:'11px',borderRadius:10,fontWeight:700,cursor:'pointer',fontSize:14},
};

// ── Main CheckoutPage ────────────────────────────────────────
export default function CheckoutPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [cart, setCart] = useState({ items: [], total: 0 });
  const [addresses, setAddresses] = useState([]);
  const [selectedAddr, setSelectedAddr] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [note, setNote] = useState('');
  const [receiver, setReceiver] = useState({ name: '', phone: '' });
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAddr, setNewAddr] = useState({ label: 'Nhà', street: '', district: '', city: 'Hà Nội' });

  // Voucher modal
  const [showVoucherModal, setShowVoucherModal] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const SHIPPING = 20000;

  useEffect(() => {
    if (user) setReceiver({ name: user.full_name || '', phone: user.phone || '' });
    cartService.getCart().then(res => {
      if (res.data.items.length === 0) navigate('/cart');
      setCart(res.data);
    });
    api.get('/addresses').then(res => {
      const list = res.data.addresses;
      setAddresses(list);
      const def = list.find(a => a.is_default) || list[0];
      if (def) setSelectedAddr(def);
      else setShowAddForm(true);
    });
  }, [user]);

  const subtotal = Number(cart.total);
  const discount = appliedCoupon?.discount_amount || 0;
  const total    = subtotal - discount + SHIPPING;

  const handleAddAddress = async () => {
    if (!newAddr.street || !newAddr.district) { setError('Vui lòng nhập địa chỉ và quận/huyện'); return; }
    const res = await api.post('/addresses', newAddr);
    const updated = await api.get('/addresses');
    setAddresses(updated.data.addresses);
    setSelectedAddr(res.data.address);
    setShowAddForm(false);
    setNewAddr({ label:'Nhà', street:'', district:'', city:'Hà Nội' });
    setError('');
  };

  const handleOrder = async () => {
    setError('');
    if (!selectedAddr)          { setError('Vui lòng chọn địa chỉ giao hàng'); return; }
    if (!receiver.name.trim())  { setError('Vui lòng nhập họ tên người nhận'); return; }
    if (!receiver.phone.trim()) { setError('Vui lòng nhập số điện thoại người nhận'); return; }
    setLoading(true);
    try {
      const delivery_address = `${selectedAddr.street}, ${selectedAddr.district}, ${selectedAddr.city}`;
      await orderService.createOrder({
        delivery_address,
        receiver_name:   receiver.name.trim(),
        receiver_phone:  receiver.phone.trim(),
        note,
        coupon_code:     appliedCoupon?.coupon?.code || null,
        discount_amount: discount,
      });
      navigate('/orders?success=1');
    } catch (err) {
      setError(err.response?.data?.message || 'Đặt hàng thất bại');
    } finally { setLoading(false); }
  };

  const payMethods = [
    { id:'cod',  Icon:FiDollarSign,  label:'Tiền mặt khi nhận hàng',     desc:'Thanh toán trực tiếp cho shipper' },
    { id:'momo', Icon:FiSmartphone,  label:'Ví điện tử (Momo, ZaloPay)', desc:'Kết nối nhanh, an toàn' },
    { id:'card', Icon:FiCreditCard,  label:'Thẻ tín dụng / Ghi nợ',      desc:'Visa, Mastercard, JCB' },
  ];

  return (
    <div>
      <Navbar />
      <div style={S.page}>
        <h1 style={S.title}>Thanh Toán</h1>
        <p style={S.subtitle}>Hoàn tất đơn hàng để thưởng thức hương vị Việt tinh tế.</p>

        {error && <div style={S.errBanner}><FiAlertCircle size={16}/> {error}</div>}

        <div style={S.layout}>
          {/* ── LEFT ── */}
          <div style={S.left}>

            {/* Địa chỉ */}
            <div style={S.section}>
              <h2 style={S.sTitle}><FiMapPin size={16} color="#C84B11"/> Địa chỉ giao hàng</h2>
              <div style={S.addrGrid}>
                {addresses.map(addr => (
                  <div key={addr.id}
                    style={{...S.addrCard,...(selectedAddr?.id===addr.id?S.addrCardOn:{})}}
                    onClick={() => setSelectedAddr(addr)}
                  >
                    {selectedAddr?.id === addr.id && <div style={S.addrCheck}><FiCheck size={10} color="white"/></div>}
                    <div style={S.addrBadge}>{addr.label}</div>
                    <div style={S.addrStr}>{addr.street}, {addr.district}, {addr.city}</div>
                  </div>
                ))}
                <div style={S.addrAdd} onClick={() => setShowAddForm(!showAddForm)}>
                  <FiPlus size={18} color="#C84B11"/>
                  <span style={{fontSize:13,color:'#C84B11',fontWeight:500}}>Thêm địa chỉ mới</span>
                </div>
              </div>
              {showAddForm && (
                <div style={S.addForm}>
                  <div style={S.fRow}>
                    <div style={S.fg}><label style={S.lbl}>Nhãn</label>
                      <select style={S.inp} value={newAddr.label} onChange={e=>setNewAddr({...newAddr,label:e.target.value})}>
                        <option>Nhà</option><option>Văn phòng</option><option>Khác</option>
                      </select>
                    </div>
                    <div style={S.fg}><label style={S.lbl}>Thành phố</label>
                      <input style={S.inp} value={newAddr.city} onChange={e=>setNewAddr({...newAddr,city:e.target.value})}/>
                    </div>
                  </div>
                  <div style={S.fg}><label style={S.lbl}>Địa chỉ *</label>
                    <input style={S.inp} placeholder="Số nhà, tên đường..." value={newAddr.street} onChange={e=>setNewAddr({...newAddr,street:e.target.value})}/>
                  </div>
                  <div style={S.fg}><label style={S.lbl}>Quận/Huyện *</label>
                    <input style={S.inp} placeholder="Quận/Huyện..." value={newAddr.district} onChange={e=>setNewAddr({...newAddr,district:e.target.value})}/>
                  </div>
                  <div style={{display:'flex',gap:10,marginTop:10}}>
                    <button style={S.saveAddrBtn} onClick={handleAddAddress}>Lưu địa chỉ</button>
                    <button style={S.cancelBtn} onClick={()=>setShowAddForm(false)}>Huỷ</button>
                  </div>
                </div>
              )}
            </div>

            {/* Thông tin người nhận */}
            <div style={S.section}>
              <h2 style={S.sTitle}><FiUser size={16} color="#C84B11"/> Thông tin người nhận</h2>
              <div style={S.fRow}>
                <div style={S.fg}>
                  <label style={S.lbl}><FiUser size={12}/> Họ và tên *</label>
                  <input style={S.inp} placeholder="Nguyễn Văn A" value={receiver.name} onChange={e=>setReceiver({...receiver,name:e.target.value})}/>
                </div>
                <div style={S.fg}>
                  <label style={S.lbl}><FiPhone size={12}/> Số điện thoại *</label>
                  <input style={S.inp} placeholder="090 123 4567" value={receiver.phone} onChange={e=>setReceiver({...receiver,phone:e.target.value})}/>
                </div>
              </div>
            </div>

            {/* Thanh toán */}
            <div style={S.section}>
              <h2 style={S.sTitle}><FiCreditCard size={16} color="#C84B11"/> Phương thức thanh toán</h2>
              {payMethods.map(({id,Icon,label,desc}) => (
                <div key={id} style={{...S.payItem,...(paymentMethod===id?S.payItemOn:{})}} onClick={()=>setPaymentMethod(id)}>
                  <div style={{...S.payIcon,...(paymentMethod===id?S.payIconOn:{})}}>
                    <Icon size={18} color={paymentMethod===id?'#C84B11':'#7A4A2A'}/>
                  </div>
                  <div style={{flex:1}}>
                    <div style={S.payLabel}>{label}</div>
                    <div style={S.payDesc}>{desc}</div>
                  </div>
                  <div style={{...S.radio,...(paymentMethod===id?S.radioOn:{})}}/>
                </div>
              ))}
            </div>

            {/* Ghi chú */}
            <div style={S.section}>
              <h2 style={S.sTitle}><FiShoppingBag size={16} color="#C84B11"/> Ghi chú</h2>
              <textarea style={S.textarea} placeholder="Ghi chú cho shipper..." value={note} onChange={e=>setNote(e.target.value)} rows={3}/>
            </div>
          </div>

          {/* ── RIGHT ── */}
          <div>
            <div style={S.summary}>
              <div style={S.sumTitle}>Tóm tắt đơn hàng</div>

              {/* Items */}
              {cart.items.map(item => (
                <div key={item.id} style={S.sumItem}>
                  <div style={S.sumImg}>
                    {item.image_url
                      ? <img src={item.image_url} alt={item.name} style={{width:'100%',height:'100%',objectFit:'cover',borderRadius:6}}/>
                      : <span style={{fontSize:18}}>🍜</span>
                    }
                    <span style={S.qtyBadge}>{item.quantity}</span>
                  </div>
                  <div style={{flex:1,fontSize:13,fontWeight:600,color:'#1A0A00'}}>{item.name}</div>
                  <div style={{fontSize:13,fontWeight:600,color:'#C84B11'}}>
                    {Number(item.subtotal).toLocaleString('vi-VN')}đ
                  </div>
                </div>
              ))}

              {/* ── VOUCHER SELECTOR (Shopee style) ── */}
              <div style={S.voucherSection}>
                <div style={S.voucherRow} onClick={() => setShowVoucherModal(true)}>
                  <div style={S.voucherLeft}>
                    <FiTag size={15} color="#C84B11"/>
                    <div>
                      <div style={S.voucherLabel}>Mã giảm giá</div>
                      {appliedCoupon ? (
                        <div style={S.voucherApplied}>
                          <FiCheckCircle size={12} color="#059669"/>
                          {appliedCoupon.coupon.code} — {appliedCoupon.message}
                        </div>
                      ) : (
                        <div style={S.voucherHint}>Chọn hoặc nhập mã giảm giá</div>
                      )}
                    </div>
                  </div>
                  <div style={S.voucherRight}>
                    {appliedCoupon && (
                      <span style={S.voucherSaving}>-{appliedCoupon.discount_amount.toLocaleString('vi-VN')}đ</span>
                    )}
                    <FiChevronRight size={16} color="#7A4A2A"/>
                  </div>
                </div>
                {appliedCoupon && (
                  <button style={S.removeVoucherBtn} onClick={(e) => { e.stopPropagation(); setAppliedCoupon(null); }}>
                    <FiX size={12}/> Bỏ áp dụng
                  </button>
                )}
              </div>

              {/* Price breakdown */}
              <div style={S.divider}/>
              <div style={S.sumRow}><span>Tạm tính</span><span>{subtotal.toLocaleString('vi-VN')}đ</span></div>
              <div style={S.sumRow}><span>Phí vận chuyển</span><span>{SHIPPING.toLocaleString('vi-VN')}đ</span></div>
              {discount > 0 && (
                <div style={{...S.sumRow,color:'#059669',fontWeight:600}}>
                  <span style={{display:'flex',alignItems:'center',gap:4}}>
                    <FiTag size={12}/> Giảm giá ({appliedCoupon.coupon.code})
                  </span>
                  <span>-{discount.toLocaleString('vi-VN')}đ</span>
                </div>
              )}
              <div style={S.divider}/>
              <div style={S.sumTotal}>
                <span>Tổng cộng</span>
                <span style={{color:'#C84B11'}}>{total.toLocaleString('vi-VN')}đ</span>
              </div>
              {discount > 0 && (
                <div style={S.savingBadge}>
                  <FiCheckCircle size={12}/> Bạn tiết kiệm {discount.toLocaleString('vi-VN')}đ
                </div>
              )}

              <button
                style={{...S.orderBtn,...(loading?S.orderBtnOff:{})}}
                onClick={handleOrder}
                disabled={loading}
              >
                {loading ? 'Đang xử lý...' : <><FiShoppingBag size={16}/> Đặt hàng ngay</>}
              </button>
              <div style={S.secureNote}><FiLock size={11}/> ĐẢM BẢO THANH TOÁN AN TOÀN 100%</div>
            </div>
          </div>
        </div>
      </div>

      {showVoucherModal && (
        <VoucherModal
          subtotal={subtotal}
          currentCoupon={appliedCoupon}
          onClose={() => setShowVoucherModal(false)}
          onApply={setAppliedCoupon}
        />
      )}

      <Footer />
    </div>
  );
}

const S = {
  page:{maxWidth:1200,margin:'0 auto',padding:'40px 24px'},
  title:{fontSize:28,fontWeight:800,color:'#1A0A00',marginBottom:4},
  subtitle:{fontSize:14,color:'#7A4A2A',marginBottom:20},
  errBanner:{display:'flex',alignItems:'center',gap:8,background:'#FEE2E2',color:'#991B1B',padding:'12px 16px',borderRadius:10,marginBottom:20,fontSize:14},
  layout:{display:'grid',gridTemplateColumns:'1fr 360px',gap:28},
  left:{display:'flex',flexDirection:'column',gap:20},
  section:{background:'white',borderRadius:16,padding:'22px 24px',boxShadow:'0 2px 8px rgba(0,0,0,0.04)'},
  sTitle:{display:'flex',alignItems:'center',gap:8,fontSize:16,fontWeight:700,color:'#1A0A00',marginBottom:16},
  addrGrid:{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12},
  addrCard:{border:'1.5px solid #F0D5C8',borderRadius:12,padding:'13px 15px',cursor:'pointer',position:'relative',transition:'all 0.15s'},
  addrCardOn:{border:'1.5px solid #C84B11',background:'#FFF8F5'},
  addrCheck:{position:'absolute',top:10,right:10,width:20,height:20,borderRadius:'50%',background:'#C84B11',display:'flex',alignItems:'center',justifyContent:'center'},
  addrBadge:{fontSize:11,fontWeight:700,color:'#C84B11',background:'#FDE8DC',display:'inline-block',padding:'2px 10px',borderRadius:10,marginBottom:6},
  addrStr:{fontSize:12,color:'#7A4A2A',lineHeight:1.5},
  addrAdd:{border:'1.5px dashed #F0D5C8',borderRadius:12,padding:'14px',cursor:'pointer',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:6,minHeight:76},
  addForm:{marginTop:16,background:'#FFF5F0',borderRadius:12,padding:'16px',display:'flex',flexDirection:'column',gap:10},
  fRow:{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12},
  fg:{display:'flex',flexDirection:'column',gap:5},
  lbl:{display:'flex',alignItems:'center',gap:5,fontSize:12,fontWeight:600,color:'#7A4A2A'},
  inp:{padding:'10px 12px',borderRadius:8,border:'1px solid #F0D5C8',fontSize:13,outline:'none',background:'white'},
  saveAddrBtn:{background:'#C84B11',color:'white',border:'none',padding:'9px 20px',borderRadius:8,fontWeight:600,cursor:'pointer',fontSize:13},
  cancelBtn:{background:'none',border:'1px solid #F0D5C8',color:'#7A4A2A',padding:'9px 16px',borderRadius:8,cursor:'pointer',fontSize:13},
  payItem:{display:'flex',alignItems:'center',gap:14,padding:'14px 16px',borderRadius:12,border:'1.5px solid #F0D5C8',cursor:'pointer',marginBottom:10,transition:'all 0.15s'},
  payItemOn:{border:'1.5px solid #C84B11',background:'#FFF8F5'},
  payIcon:{width:40,height:40,borderRadius:10,background:'#F5F5F5',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0},
  payIconOn:{background:'#FDE8DC'},
  payLabel:{fontSize:14,fontWeight:600,color:'#1A0A00'},
  payDesc:{fontSize:12,color:'#7A4A2A'},
  radio:{width:20,height:20,borderRadius:'50%',border:'2px solid #F0D5C8',flexShrink:0},
  radioOn:{border:'6px solid #C84B11'},
  textarea:{width:'100%',padding:'12px',borderRadius:8,border:'1px solid #F0D5C8',fontSize:14,outline:'none',resize:'vertical',boxSizing:'border-box'},

  summary:{background:'#FFF5F0',borderRadius:16,padding:'22px',border:'1px solid #F0D5C8',position:'sticky',top:80},
  sumTitle:{fontWeight:700,fontSize:16,color:'#1A0A00',marginBottom:16},
  sumItem:{display:'flex',alignItems:'center',gap:12,marginBottom:12},
  sumImg:{width:44,height:44,borderRadius:8,background:'#F0D5C8',flexShrink:0,overflow:'hidden',display:'flex',alignItems:'center',justifyContent:'center',position:'relative'},
  qtyBadge:{position:'absolute',top:-5,right:-5,width:17,height:17,borderRadius:'50%',background:'#C84B11',color:'white',fontSize:10,fontWeight:700,display:'flex',alignItems:'center',justifyContent:'center'},

  // Voucher selector row
  voucherSection:{background:'white',borderRadius:12,overflow:'hidden',margin:'10px 0'},
  voucherRow:{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'13px 14px',cursor:'pointer',transition:'background 0.15s'},
  voucherLeft:{display:'flex',alignItems:'center',gap:10},
  voucherLabel:{fontSize:13,fontWeight:700,color:'#1A0A00',marginBottom:2},
  voucherApplied:{display:'flex',alignItems:'center',gap:4,fontSize:12,color:'#059669',fontWeight:600},
  voucherHint:{fontSize:12,color:'#7A4A2A'},
  voucherRight:{display:'flex',alignItems:'center',gap:6},
  voucherSaving:{fontSize:13,fontWeight:700,color:'#059669'},
  removeVoucherBtn:{display:'flex',alignItems:'center',gap:4,background:'none',border:'none',borderTop:'1px solid #F9F0EB',padding:'8px 14px',color:'#DC2626',fontSize:12,cursor:'pointer',width:'100%',fontFamily:'inherit'},

  divider:{height:1,background:'#F0D5C8',margin:'10px 0'},
  sumRow:{display:'flex',justifyContent:'space-between',fontSize:13,color:'#7A4A2A',marginBottom:8,alignItems:'center'},
  sumTotal:{display:'flex',justifyContent:'space-between',fontSize:18,fontWeight:800,marginBottom:8},
  savingBadge:{display:'flex',alignItems:'center',justifyContent:'center',gap:5,background:'#D1FAE5',color:'#065F46',fontSize:12,fontWeight:600,padding:'6px',borderRadius:8,marginBottom:14},
  orderBtn:{width:'100%',background:'#C84B11',color:'white',border:'none',padding:'14px',borderRadius:10,fontWeight:700,fontSize:15,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',gap:8,marginTop:4},
  orderBtnOff:{background:'#ccc',cursor:'not-allowed'},
  secureNote:{display:'flex',alignItems:'center',justifyContent:'center',gap:5,fontSize:11,color:'#7A4A2A',marginTop:10,letterSpacing:0.4},
};
