import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import ProductCard from '../../components/common/ProductCard';
import productService from '../../services/productService';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const activeCategory = searchParams.get('category_id');

  useEffect(() => {
    productService.getCategories().then(res => setCategories(res.data.categories));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (activeCategory) params.category_id = activeCategory;
    if (search) params.search = search;
    productService.getProducts(params)
      .then(res => setProducts(res.data.products))
      .finally(() => setLoading(false));
  }, [activeCategory, search]);

  const handleCategoryClick = (id) => {
    const params = {};
    if (id) params.category_id = id;
    if (search) params.search = search;
    setSearchParams(params);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const params = {};
    if (activeCategory) params.category_id = activeCategory;
    if (search.trim()) params.search = search.trim();
    setSearchParams(params);
  };

  return (
    <div>
      <Navbar />
      <div style={styles.page}>
        {/* Sidebar */}
        <aside style={styles.sidebar}>
          <div style={styles.sideSection}>
            <div style={styles.sideTitle}>Danh mục</div>
            <div
              style={{
                ...styles.sideItem,
                ...(activeCategory === null ? styles.sideItemActive : {}),
              }}
              onClick={() => handleCategoryClick(null)}
            >
              Tất cả
            </div>
            {categories.map(cat => (
              <div
                key={cat.id}
                style={{
                  ...styles.sideItem,
                  ...(activeCategory === String(cat.id) ? styles.sideItemActive : {}),
                }}
                onClick={() => handleCategoryClick(cat.id)}
              >
                {cat.name}
              </div>
            ))}
          </div>

          
        </aside>

        {/* Content */}
        <div style={styles.content}>
          <h1 style={styles.pageTitle}>Thực Đơn Của Chúng Tôi</h1>
          <p style={styles.pageDesc}>Khám phá tinh hoa ẩm thực Việt qua những món ăn được chế biến từ nguyên liệu tươi ngon nhất trong ngày.</p>

          {/* Search bar */}
          <form onSubmit={handleSearch} style={styles.searchBar}>
            <input
              type="text"
              placeholder="Tìm kiếm món ăn..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={styles.searchInput}
            />
            <button type="submit" style={styles.searchBtn}>Tìm</button>
          </form>

          {loading ? (
            <div style={styles.loading}>Đang tải...</div>
          ) : products.length === 0 ? (
            <div style={styles.empty}>Không tìm thấy món ăn nào</div>
          ) : (
            <div style={styles.grid}>
              {products.map(p => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}

const styles = {
  page: {
    maxWidth: 1200, margin: '0 auto', padding: '40px 24px',
    display: 'grid', gridTemplateColumns: '220px 1fr', gap: 32,
  },
  sidebar: { display: 'flex', flexDirection: 'column', gap: 24 },
  sideSection: {
    background: 'white', borderRadius: 12, padding: 20,
    boxShadow: '0 2px 12px rgba(200,75,17,0.06)',
  },
  sideTitle: { fontWeight: 700, fontSize: 14, color: '#1A0A00', marginBottom: 12 },
  sideItem: {
    padding: '10px 12px', borderRadius: 8, fontSize: 14, cursor: 'pointer',
    color: '#7A4A2A', transition: 'all 0.15s',
  },
  sideItemActive: {
    background: '#FDE8DC', color: '#C84B11', fontWeight: 600,
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
  },

  content: {},
  pageTitle: { fontSize: 28, fontWeight: 800, color: '#1A0A00', marginBottom: 8 },
  pageDesc: { fontSize: 14, color: '#7A4A2A', marginBottom: 24, lineHeight: 1.7 },

  searchBar: { display: 'flex', gap: 12, marginBottom: 28 },
  searchInput: {
    flex: 1, padding: '10px 16px', borderRadius: 8, border: '1.5px solid #F0D5C8',
    fontSize: 14, outline: 'none', background: 'white',
  },
  searchBtn: {
    background: '#C84B11', color: 'white', border: 'none',
    padding: '10px 24px', borderRadius: 8, fontWeight: 600, cursor: 'pointer',
  },

  grid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 },
  loading: { textAlign: 'center', padding: '60px 0', color: '#7A4A2A' },
  empty: { textAlign: 'center', padding: '60px 0', color: '#7A4A2A', fontSize: 16 },
};
