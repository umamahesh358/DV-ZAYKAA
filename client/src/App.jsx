import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from './components/ui/toaster.jsx';
import { useAuthStore } from './store/authStore.js';

// Public pages
import LandingPage from './pages/public/LandingPage.jsx';
import AuthPage from './pages/auth/AuthPage.jsx';
import RegionSelectPage from './pages/auth/RegionSelectPage.jsx';

// Customer pages
import CustomerHome from './pages/customer/CustomerHome.jsx';
import MenuListing from './pages/customer/MenuListing.jsx';
import MenuDetail from './pages/customer/MenuDetail.jsx';
import CartPage from './pages/customer/CartPage.jsx';
import CheckoutPage from './pages/customer/CheckoutPage.jsx';
import OrderTracking from './pages/customer/OrderTracking.jsx';
import OrderHistory from './pages/customer/OrderHistory.jsx';

// Chef pages
import ChefDashboard from './pages/chef/ChefDashboard.jsx';
import ChefMenuManager from './pages/chef/ChefMenuManager.jsx';
import ChefOrders from './pages/chef/ChefOrders.jsx';
import ChefEarnings from './pages/chef/ChefEarnings.jsx';
import ChefOnboarding from './pages/chef/ChefOnboarding.jsx';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import ChefApprovals from './pages/admin/ChefApprovals.jsx';
import AdminOrders from './pages/admin/AdminOrders.jsx';
import AdminAnalytics from './pages/admin/AdminAnalytics.jsx';

// Delivery pages
import DeliveryDashboard from './pages/delivery/DeliveryDashboard.jsx';

// Layout
import CustomerLayout from './components/layout/CustomerLayout.jsx';
import ChefLayout from './components/layout/ChefLayout.jsx';
import AdminLayout from './components/layout/AdminLayout.jsx';

const ProtectedRoute = ({ children, roles }) => {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/auth" replace />;
  if (roles && !roles.includes(user?.role)) return <Navigate to="/" replace />;
  return children;
};

export default function App() {
  const { user, isAuthenticated } = useAuthStore();

  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={isAuthenticated ? <Navigate to={`/${user?.role}`} replace /> : <AuthPage />} />
        <Route path="/select-region" element={<ProtectedRoute><RegionSelectPage /></ProtectedRoute>} />

        {/* Customer */}
        <Route path="/customer" element={<ProtectedRoute roles={['customer']}><CustomerLayout /></ProtectedRoute>}>
          <Route index element={<CustomerHome />} />
          <Route path="menu" element={<MenuListing />} />
          <Route path="menu/:id" element={<MenuDetail />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="orders" element={<OrderHistory />} />
          <Route path="orders/:id" element={<OrderTracking />} />
        </Route>

        {/* Chef */}
        <Route path="/chef" element={<ProtectedRoute roles={['chef']}><ChefLayout /></ProtectedRoute>}>
          <Route index element={<ChefDashboard />} />
          <Route path="onboarding" element={<ChefOnboarding />} />
          <Route path="menu" element={<ChefMenuManager />} />
          <Route path="orders" element={<ChefOrders />} />
          <Route path="earnings" element={<ChefEarnings />} />
        </Route>

        {/* Admin */}
        <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminLayout /></ProtectedRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="approvals" element={<ChefApprovals />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="analytics" element={<AdminAnalytics />} />
        </Route>

        {/* Delivery */}
        <Route path="/delivery" element={<ProtectedRoute roles={['delivery']}><DeliveryDashboard /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster />
    </BrowserRouter>
  );
}
