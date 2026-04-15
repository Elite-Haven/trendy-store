import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import { useCartStore } from './stores/cartStore';
import SettingsProvider from './components/SettingsProvider';
import { CurrencyProvider } from './context/CurrencyContext';


import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import Register from './pages/Register';
import Orders from './pages/Orders';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import About from './pages/About';
import Contact from './pages/Contact';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsConditions from './pages/TermsConditions';
import RefundPolicy from './pages/RefundPolicy';
import Faq from './pages/Faq';
import ShippingPolicy from './pages/ShippingPolicy';
import CookiePolicy from './pages/CookiePolicy';
import ReturnsPolicy from './pages/ReturnsPolicy';
import AdminDashboard from './pages/admin/Dashboard';
import AdminProducts from './pages/admin/Products';
import RegularProducts from './pages/admin/RegularProducts';
import BestSellers from './pages/admin/BestSellers';
import NewArrivals from './pages/admin/NewArrivals';

import AdminOrders from './pages/admin/Orders';
import AdminCategories from './pages/admin/Categories';
import AdminInventory from './pages/admin/Inventory';
import Settings from './pages/admin/Settings';
import Coupons from './pages/admin/Coupons';
import Reviews from './pages/admin/Reviews';
import Notifications from './pages/admin/Notifications';
import Banners from './pages/admin/Banners';
import AdminLayout from './pages/admin/AdminLayout';
import AdminAnalytics from './pages/admin/Analytics';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import AnnouncementBar from './components/AnnouncementBar';
import SEOHead from './components/SEOHead';

function PrivateRoute({ children, adminOnly = false }) {
  const { isAuthenticated, user, isLoading, isInitialized } = useAuthStore();
  
  if (!isInitialized || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#8B5A2B]"></div>
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  
  if (adminOnly && user?.role !== 'admin') {
    return <Navigate to="/" />;
  }
  
  return children;
}

function AppContent() {
  const location = useLocation();
  const isAdminPage = location.pathname.startsWith('/admin');
  
   const { fetchUser } = useAuthStore();
   const { fetchCart } = useCartStore();

   useEffect(() => {
     fetchUser();
   }, [fetchUser]);

   useEffect(() => {
     fetchCart();
   }, [fetchCart]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <SEOHead />
      {!isAdminPage && <AnnouncementBar />}
      {!isAdminPage && <Navbar />}
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:slug" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/orders" element={<PrivateRoute><Orders /></PrivateRoute>} />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-conditions" element={<TermsConditions />} />
           <Route path="/refund-policy" element={<RefundPolicy />} />
           <Route path="/faq" element={<Faq />} />
           <Route path="/shipping-policy" element={<ShippingPolicy />} />
            <Route path="/cookie-policy" element={<CookiePolicy />} />
            <Route path="/returns-policy" element={<ReturnsPolicy />} />
          
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
           <Route 
             path="/admin/dashboard" 
             element={
               <PrivateRoute adminOnly>
                 <AdminLayout><AdminDashboard /></AdminLayout>
               </PrivateRoute>
             } 
           />
           <Route 
              path="/admin/analytics" 
              element={
                <PrivateRoute adminOnly>
                  <AdminLayout><AdminAnalytics /></AdminLayout>
                </PrivateRoute>
              } 
            />
            <Route 
              path="/admin/products" 
              element={
                <PrivateRoute adminOnly>
                  <AdminLayout><AdminProducts /></AdminLayout>
                </PrivateRoute>
              } 
            />
            <Route 
              path="/admin/regular-products" 
              element={
                <PrivateRoute adminOnly>
                  <AdminLayout><RegularProducts /></AdminLayout>
                </PrivateRoute>
              } 
            />
            <Route 
              path="/admin/best-sellers" 
              element={
                <PrivateRoute adminOnly>
                  <AdminLayout><BestSellers /></AdminLayout>
                </PrivateRoute>
              } 
            />
            <Route 
              path="/admin/new-arrivals" 
              element={
                <PrivateRoute adminOnly>
                  <AdminLayout><NewArrivals /></AdminLayout>
                </PrivateRoute>
              } 
            />

           <Route
            path="/admin/orders" 
            element={
              <PrivateRoute adminOnly>
                <AdminLayout><AdminOrders /></AdminLayout>
              </PrivateRoute>
            } 
          />
          <Route 
            path="/admin/categories" 
            element={
              <PrivateRoute adminOnly>
                <AdminLayout><AdminCategories /></AdminLayout>
              </PrivateRoute>
            } 
          />
          <Route 
            path="/admin/inventory" 
            element={
              <PrivateRoute adminOnly>
                <AdminLayout><AdminInventory /></AdminLayout>
              </PrivateRoute>
            } 
          />
          <Route 
            path="/admin/settings" 
            element={
              <PrivateRoute adminOnly>
                <AdminLayout><Settings /></AdminLayout>
              </PrivateRoute>
            } 
          />
          <Route 
            path="/admin/coupons" 
            element={
              <PrivateRoute adminOnly>
                <AdminLayout><Coupons /></AdminLayout>
              </PrivateRoute>
            } 
          />
          <Route 
            path="/admin/reviews" 
            element={
              <PrivateRoute adminOnly>
                <AdminLayout><Reviews /></AdminLayout>
              </PrivateRoute>
            } 
          />
          <Route 
            path="/admin/notifications" 
            element={
              <PrivateRoute adminOnly>
                <AdminLayout><Notifications /></AdminLayout>
              </PrivateRoute>
            } 
          />
          <Route 
            path="/admin/banners" 
            element={
              <PrivateRoute adminOnly>
                <AdminLayout><Banners /></AdminLayout>
              </PrivateRoute>
            } 
          />
        </Routes>
      </div>
      {!isAdminPage && <Footer />}
    </div>
  );
}

function App() {
  return (
    <Router>
      <SettingsProvider>
        <CurrencyProvider>
          <AppContent />
        </CurrencyProvider>
      </SettingsProvider>
    </Router>
  );
}

export default App;