import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  FiSearch, FiShoppingCart, FiBell, FiUser,
  FiLogOut, FiGrid, FiPackage, FiChevronDown,
  FiHeart, FiTag
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

export default function Navbar({ cartCount = 0 }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [search, setSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  // Fix: navigate kèm search param đúng cách
  const handleSearch = (e) => {
    e.preventDefault();
    const q = search.trim();
    if (q) {
      navigate(`/products?search=${encodeURIComponent(q)}`);
    }
  };

  // Fix: bấm Enter trong ô search cũng tìm được
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      const q = search.trim();
      if (q) navigate(`/products?search=${encodeURIComponent(q)}`);
    }
  };

  const active = (path) => location.pathname === path;

  const navLinks = [
    { path:'/', label:'Trang chủ' },
    { path:'/products', label:'Thực đơn' },
    { path:'/orders', label:'Đơn hàng' },
    { path:'/coupons', label:'Ưu đãi' },
  ];

  return (
    <nav style={S.nav}>
      <div style={S.inner}>
        <Link to="/" style={S.logo}>Ẩm Thực Việt</Link>

        <div style={S.links}>
          {navLinks.map(({ path, label }) => (
            <Link key={path} to={path} style={{ ...S.link, ...(active(path) ? S.linkOn : {}) }}>
              {label}
            </Link>
          ))}
        </div>

        <div style={S.right}>
          {/* Search — fix: type="search" + onKeyDown */}
          <form onSubmit={handleSearch} style={S.searchBox}>
            <FiSearch size={14} color="#B08070" style={{ flexShrink: 0 }} />
            <input
              type="text"
              placeholder="Tìm kiếm món ăn..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={handleKeyDown}
              style={S.searchInput}
            />
            {search && (
              <button
                type="submit"
                style={S.searchSubmitBtn}
                title="Tìm kiếm"
              >
                <FiSearch size={12} color="#C84B11" />
              </button>
            )}
          </form>

          {/* Wishlist */}
          <Link to="/wishlist" style={S.iconBtn} title="Yêu thích">
            <FiHeart size={17} color="#7A4A2A" />
          </Link>

          {/* Cart */}
          <Link to="/cart" style={S.iconBtn} id="cart-icon-btn" title="Giỏ hàng">
            <FiShoppingCart size={17} color="#7A4A2A" />
            {cartCount > 0 && <span style={S.badge}>{cartCount}</span>}
          </Link>

        

          {/* User */}
          {user ? (
            <div style={{ position:'relative' }}>
              <div style={S.avatarBtn} onClick={() => setShowDropdown(!showDropdown)}>
                <div style={S.avatar}>{user.full_name?.charAt(0).toUpperCase()}</div>
                <FiChevronDown size={12} color="#7A4A2A" />
              </div>
              {showDropdown && (
                <>
                  <div style={S.backdrop} onClick={() => setShowDropdown(false)} />
                  <div style={S.dropdown}>
                    <div style={S.ddHeader}>
                      <div style={{ fontWeight:600, fontSize:14, color:'#1A0A00' }}>{user.full_name}</div>
                      <div style={{ fontSize:12, color:'#7A4A2A' }}>{user.email}</div>
                    </div>
                    {[
                      { path:'/profile',  icon:FiUser,    label:'Hồ sơ cá nhân' },
                      { path:'/orders',   icon:FiPackage, label:'Đơn hàng của tôi' },
                      { path:'/wishlist', icon:FiHeart,   label:'Danh sách yêu thích' },
                      { path:'/coupons',  icon:FiTag,     label:'Phiếu giảm giá của tôi' },
                    ].map(({ path, icon:Icon, label }) => (
                      <Link key={path} to={path} style={S.ddItem} onClick={() => setShowDropdown(false)}>
                        <Icon size={14} color="#7A4A2A" /> {label}
                      </Link>
                    ))}
                    {user.role === 'admin' && (
                      <Link to="/admin" style={S.ddItem} onClick={() => setShowDropdown(false)}>
                        <FiGrid size={14} color="#7A4A2A" /> Quản trị admin
                      </Link>
                    )}
                    <div style={S.ddDivider} />
                    <button style={S.ddLogout} onClick={() => { logout(); navigate('/'); setShowDropdown(false); }}>
                      <FiLogOut size={14} color="#C84B11" /> Đăng xuất
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div style={{ display:'flex', gap:8 }}>
              <Link to="/login" style={S.btnLogin}>Đăng nhập</Link>
              <Link to="/register" style={S.btnRegister}>Đăng ký</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

const S = {
  nav:{background:'#FFF5F0',borderBottom:'1px solid #F0D5C8',position:'sticky',top:0,zIndex:100},
  inner:{maxWidth:1200,margin:'0 auto',padding:'0 24px',height:64,display:'flex',alignItems:'center',gap:24},
  logo:{fontSize:20,fontWeight:700,color:'#C84B11',whiteSpace:'nowrap',textDecoration:'none'},
  links:{display:'flex',gap:22,flex:1},
  link:{fontSize:14,color:'#7A4A2A',fontWeight:400,textDecoration:'none',transition:'color 0.2s'},
  linkOn:{color:'#C84B11',fontWeight:600,borderBottom:'2px solid #C84B11',paddingBottom:2},
  right:{display:'flex',alignItems:'center',gap:8},
  searchBox:{display:'flex',alignItems:'center',background:'white',border:'1px solid #F0D5C8',borderRadius:24,padding:'7px 12px 7px 14px',gap:8,transition:'border-color 0.2s'},
  searchInput:{border:'none',outline:'none',fontSize:13,background:'transparent',width:160,color:'#1A0A00'},
  searchSubmitBtn:{background:'none',border:'none',cursor:'pointer',display:'flex',alignItems:'center',padding:'2px'},
  iconBtn:{width:38,height:38,display:'flex',alignItems:'center',justifyContent:'center',borderRadius:'50%',background:'white',border:'1px solid #F0D5C8',cursor:'pointer',position:'relative',textDecoration:'none',flexShrink:0},
  badge:{position:'absolute',top:-4,right:-4,width:17,height:17,borderRadius:'50%',background:'#C84B11',color:'white',fontSize:10,fontWeight:700,display:'flex',alignItems:'center',justifyContent:'center'},
  avatarBtn:{display:'flex',alignItems:'center',gap:6,cursor:'pointer',padding:'4px 10px',borderRadius:24,border:'1px solid #F0D5C8',background:'white'},
  avatar:{width:28,height:28,borderRadius:'50%',background:'#C84B11',color:'white',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:13},
  backdrop:{position:'fixed',inset:0,zIndex:199},
  dropdown:{position:'absolute',top:46,right:0,background:'white',border:'1px solid #F0D5C8',borderRadius:14,boxShadow:'0 8px 32px rgba(0,0,0,0.12)',minWidth:220,overflow:'hidden',zIndex:200},
  ddHeader:{padding:'14px 16px',borderBottom:'1px solid #F0D5C8',background:'#FFF5F0'},
  ddItem:{display:'flex',alignItems:'center',gap:10,padding:'11px 16px',fontSize:14,color:'#1A0A00',textDecoration:'none'},
  ddDivider:{height:1,background:'#F0D5C8',margin:'4px 0'},
  ddLogout:{display:'flex',alignItems:'center',gap:10,width:'100%',padding:'11px 16px',fontSize:14,color:'#C84B11',background:'none',border:'none',cursor:'pointer',fontFamily:'inherit'},
  btnLogin:{padding:'8px 16px',borderRadius:8,border:'1.5px solid #C84B11',color:'#C84B11',fontSize:13,fontWeight:500,textDecoration:'none'},
  btnRegister:{padding:'8px 16px',borderRadius:8,background:'#C84B11',color:'white',fontSize:13,fontWeight:500,textDecoration:'none'},
};
