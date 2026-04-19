import { Link } from 'react-router-dom';
import { IoLocationSharp, IoMail } from 'react-icons/io5';
import { MdPhoneInTalk } from 'react-icons/md';
import { FaFacebook } from "react-icons/fa";
export default function Footer() {
  return (
    <footer style={styles.footer}>
      <div style={styles.inner}>
        <div style={styles.col}>
          <div style={styles.brand}>Ẩm Thực Việt</div>
          <p style={styles.desc}>Mang tinh hoa ẩm thực Việt đến từng gia đình với chất lượng phục vụ tận tâm nhất.</p>
        </div>

        <div style={styles.col}>
          <div style={styles.colTitle}>Về chúng tôi</div>
          <Link to="/" style={styles.footerLink}>Giới thiệu</Link>
          <Link to="/" style={styles.footerLink}>Tuyển dụng</Link>
          <Link to="/" style={styles.footerLink}>Hợp tác kinh doanh</Link>
          <Link to="/" style={styles.footerLink}>Blog ẩm thực</Link>
        </div>

        <div style={styles.col}>
          <div style={styles.colTitle}>Chính sách</div>
          <Link to="/" style={styles.footerLink}>Chính sách bảo mật</Link>
          <Link to="/" style={styles.footerLink}>Điều khoản sử dụng</Link>
          <Link to="/" style={styles.footerLink}>Chính sách giao hàng</Link>
          <Link to="/" style={styles.footerLink}>Hoàn trả tiền</Link>
        </div>

        <div style={styles.col}>
          <div style={styles.colTitle}>Liên hệ</div>
          <div style={styles.contactItem}>
            <IoLocationSharp style={styles.icon} />
            <span>Hồ Triều khúc, Hà Nội</span>
          </div>
          <div style={styles.contactItem}>
            <MdPhoneInTalk style={styles.icon} />
            <span>0388732005</span>
          </div>
          <div style={styles.contactItem}>
            <IoMail style={styles.icon} />
            <a href="mailto:dotrungthong0703@gmail.vn" style={styles.footerLink}>
              dotrungthong0703@gmail.com
            </a>
          </div>
          <div style={styles.contactItem}>
            <FaFacebook style={styles.icon} />
            <a href="https://www.facebook.com/trthong2005" target="_blank" rel="noopener noreferrer" style={styles.footerLink}>
              https://www.facebook.com/trthong2005
            </a>
          </div>
        </div>
      </div>
      <div style={styles.bottom}>
        © 2026 Ẩm Thực Việt. Tôn vinh hương vị Việt.
      </div>
    </footer>
  );
}

const styles = {
  footer: {
    background: '#FFF5F0',
    borderTop: '1px solid #F0D5C8',
    marginTop: 80,
  },
  inner: {
    maxWidth: 1200,
    margin: '0 auto',
    padding: '48px 24px 32px',
    display: 'grid',
    gridTemplateColumns: '2fr 1fr 1fr 1fr',
    gap: 40,
  },
  col: { display: 'flex', flexDirection: 'column', gap: 10 },
  brand: { fontSize: 18, fontWeight: 700, color: '#C84B11', marginBottom: 4 },
  desc: { fontSize: 13, color: '#7A4A2A', lineHeight: 1.7 },
  colTitle: { fontSize: 14, fontWeight: 600, color: '#1A0A00', marginBottom: 4 },
  footerLink: { fontSize: 13, color: '#7A4A2A', display: 'block', textDecoration: 'none' },
  
  // 3. Thêm style mới cho phần icon và text
  contactItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontSize: 13,
    color: '#7A4A2A',
  },
  icon: {
    color: '#C84B11', // Màu cam thương hiệu của bạn
    fontSize: 16,
  },
  
  bottom: {
    borderTop: '1px solid #F0D5C8',
    padding: '16px 24px',
    textAlign: 'center',
    fontSize: 13,
    color: '#B08070',
  },
};