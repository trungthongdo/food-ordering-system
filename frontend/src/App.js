import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import { ForgotPasswordPage, ResetPasswordPage } from './pages/Auth/ForgotPassword';
import HomePage from './pages/Customer/HomePage';
import ProductsPage from './pages/Customer/ProductsPage';
import ProductDetailPage from './pages/Customer/ProductDetailPage';
import CartPage from './pages/Customer/CartPage';
import CheckoutPage from './pages/Customer/CheckoutPage';
import OrdersPage from './pages/Customer/OrdersPage';
import OrderDetailPage from './pages/Customer/OrderDetailPage';
import ProfilePage from './pages/Customer/ProfilePage_v2';
import WishlistPage from './pages/Customer/WishlistPage';
import CouponStorePage from './pages/Customer/CouponStorePage';
import AdminDashboard from './pages/Admin/AdminDashboard';
import AdminOrdersPage from './pages/Admin/AdminOrdersPage';
import AdminOrderDetailPage from './pages/Admin/AdminOrderDetailPage';
import AdminProductsPage from './pages/Admin/AdminProductsPage';
import AdminCouponsPage from './pages/Admin/AdminCouponsPage';

const PrivateRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
};
const AdminRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/"                element={<HomePage />} />
      <Route path="/products"        element={<ProductsPage />} />
      <Route path="/products/:id"    element={<ProductDetailPage />} />
      <Route path="/login"           element={<Login />} />
      <Route path="/register"        element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password"  element={<ResetPasswordPage />} />
      <Route path="/coupons"         element={<CouponStorePage />} />

      {/* Private */}
      <Route path="/cart"         element={<PrivateRoute><CartPage /></PrivateRoute>} />
      <Route path="/checkout"     element={<PrivateRoute><CheckoutPage /></PrivateRoute>} />
      <Route path="/orders"       element={<PrivateRoute><OrdersPage /></PrivateRoute>} />
      <Route path="/orders/:id"   element={<PrivateRoute><OrderDetailPage /></PrivateRoute>} />
      <Route path="/profile"      element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
      <Route path="/wishlist"     element={<PrivateRoute><WishlistPage /></PrivateRoute>} />

      {/* Admin */}
      <Route path="/admin"              element={<AdminRoute><AdminDashboard /></AdminRoute>} />
      <Route path="/admin/orders"       element={<AdminRoute><AdminOrdersPage /></AdminRoute>} />
      <Route path="/admin/orders/:id"   element={<AdminRoute><AdminOrderDetailPage /></AdminRoute>} />
      <Route path="/admin/products"     element={<AdminRoute><AdminProductsPage /></AdminRoute>} />
      <Route path="/admin/coupons"      element={<AdminRoute><AdminCouponsPage /></AdminRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}