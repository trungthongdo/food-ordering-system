import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiShoppingCart, FiCheck, FiHeart } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import cartService from '../../services/cartService';
import wishlistService from '../../services/wishlistservice.js';

function flyToCart(sourceEl) {
  const cartBtn = document.getElementById('cart-icon-btn');
  if (!cartBtn || !sourceEl) return;
  const srcRect = sourceEl.getBoundingClientRect();
  const cartRect = cartBtn.getBoundingClientRect();
  const dot = document.createElement('div');
  dot.style.cssText = `position:fixed;width:16px;height:16px;border-radius:50%;background:#C84B11;z-index:9999;pointer-events:none;left:${srcRect.left+srcRect.width/2-8}px;top:${srcRect.top+srcRect.height/2-8}px;transition:all 0.65s cubic-bezier(0.25,0.46,0.45,0.94);opacity:1;transform:scale(1);`;
  document.body.appendChild(dot);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    dot.style.left=`${cartRect.left+cartRect.width/2-8}px`;
    dot.style.top=`${cartRect.top+cartRect.height/2-8}px`;
    dot.style.transform='scale(0.2)';dot.style.opacity='0';
  }));
  setTimeout(() => {
    dot.remove();
    cartBtn.style.transition='transform 0.15s';cartBtn.style.transform='scale(1.3)';
    setTimeout(()=>{cartBtn.style.transform='scale(1)';},180);
  }, 650);
}

export default function ProductCard({ product, onCartUpdate, initialLiked = false }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [liked, setLiked] = useState(initialLiked);

  const handleAdd = async (e) => {
    e.stopPropagation();
    if (!user) { navigate('/login'); return; }
    if (adding) return;
    setAdding(true);
    flyToCart(e.currentTarget);
    try {
      await cartService.addToCart(product.id, 1);
      setAdded(true);
      if (onCartUpdate) onCartUpdate();
      setTimeout(() => setAdded(false), 1800);
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể thêm vào giỏ hàng');
    } finally { setAdding(false); }
  };

  const handleLike = async (e) => {
    e.stopPropagation();
    if (!user) { navigate('/login'); return; }
    try {
      const res = await wishlistService.toggle(product.id);
      setLiked(res.data.liked);
    } catch (err) { console.error(err); }
  };

  return (
    <div
      style={S.card}
      onClick={() => navigate(`/products/${product.id}`)}
      onMouseEnter={e => { e.currentTarget.style.transform='translateY(-4px)'; e.currentTarget.style.boxShadow='0 8px 24px rgba(200,75,17,0.14)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform='translateY(0)'; e.currentTarget.style.boxShadow='0 2px 12px rgba(200,75,17,0.07)'; }}
    >
      <div style={S.imgWrap}>
        {product.image_url ? <img src={product.image_url} alt={product.name} style={S.img} /> : <div style={S.imgPh}>🍜</div>}
        {!product.is_available && <div style={S.outOfStock}>Hết hàng</div>}
        <button style={{...S.likeBtn,...(liked?S.likeBtnOn:{})}} onClick={handleLike}>
          <FiHeart size={14} fill={liked?'#C84B11':'none'} color={liked?'#C84B11':'#7A4A2A'} strokeWidth={liked?0:2}/>
        </button>
      </div>
      <div style={S.body}>
        {product.category_name && <div style={S.cat}>{product.category_name}</div>}
        <div style={S.name}>{product.name}</div>
        {product.description && <div style={S.desc}>{product.description}</div>}
        <div style={S.footer}>
          <div style={S.price}>{Number(product.price).toLocaleString('vi-VN')}đ</div>
          <button style={{...S.addBtn,...(added?S.addBtnDone:{}),...(!product.is_available?S.addBtnOff:{})}} onClick={handleAdd} disabled={!product.is_available}>
            {added ? <><FiCheck size={13} strokeWidth={3}/> Đã thêm</> : <><FiShoppingCart size={13}/> Thêm</>}
          </button>
        </div>
      </div>
    </div>
  );
}

const S = {
  card:{background:'white',borderRadius:14,overflow:'hidden',boxShadow:'0 2px 12px rgba(200,75,17,0.07)',cursor:'pointer',transition:'transform 0.2s,box-shadow 0.2s'},
  imgWrap:{position:'relative',paddingTop:'65%',background:'#FFF5F0'},
  img:{position:'absolute',top:0,left:0,width:'100%',height:'100%',objectFit:'cover'},
  imgPh:{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',fontSize:48},
  outOfStock:{position:'absolute',top:8,left:8,background:'rgba(0,0,0,0.55)',color:'white',fontSize:11,padding:'3px 10px',borderRadius:20},
  likeBtn:{position:'absolute',top:8,right:8,width:32,height:32,borderRadius:'50%',background:'white',border:'none',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',boxShadow:'0 1px 4px rgba(0,0,0,0.1)',transition:'all 0.15s'},
  likeBtnOn:{background:'#FDE8DC'},
  body:{padding:'12px 14px 14px'},
  cat:{fontSize:11,color:'#C84B11',fontWeight:600,marginBottom:3,textTransform:'uppercase',letterSpacing:0.4},
  name:{fontWeight:600,fontSize:15,color:'#1A0A00',marginBottom:4},
  desc:{fontSize:12,color:'#7A4A2A',lineHeight:1.5,overflow:'hidden',display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical',marginBottom:8},
  footer:{display:'flex',alignItems:'center',justifyContent:'space-between',marginTop:8},
  price:{fontWeight:700,fontSize:16,color:'#C84B11'},
  addBtn:{background:'#C84B11',color:'white',border:'none',borderRadius:8,padding:'7px 12px',fontSize:12,fontWeight:600,cursor:'pointer',display:'flex',alignItems:'center',gap:5,transition:'background 0.2s'},
  addBtnDone:{background:'#059669'},
  addBtnOff:{background:'#ccc',cursor:'not-allowed'},
};
