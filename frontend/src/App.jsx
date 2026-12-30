import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import CustomerLayout from './layouts/CustomerLayout';
import AdminLayout from './layouts/AdminLayout';

import HomePage from './pages/HomePage';
import ShopPage from './customer/ShopPage';
import ProductDetailPage from './customer/ProductDetailPage';
import FindBatteryPage from './customer/FindBatteryPage';
import CartPage from './customer/CartPage';
import CheckoutPage from './customer/CheckoutPage';
import OrderConfirmationPage from './customer/OrderConfirmationPage';
import BookServicePage from './customer/BookServicePage';
import ExchangePage from './customer/ExchangePage';
import WarrantyPage from './customer/WarrantyPage';
import CustomerLoginPage from './customer/CustomerLoginPage';
import CustomerAccountPage from './customer/CustomerAccountPage';
import TrackOrderPage from './customer/TrackOrderPage';
import OffersPage from './customer/OffersPage';
import AboutPage from './customer/AboutPage';
import ContactPage from './customer/ContactPage';
import PuneSeoLandingPage from './customer/PuneSeoLandingPage';

import AdminLoginPage from './admin/AdminLoginPage';
import AdminDashboardPage from './admin/AdminDashboardPage';
import AdminProductsPage from './admin/AdminProductsPage';
import AdminCategoriesBrandsPage from './admin/AdminCategoriesBrandsPage';
import AdminInventoryPage from './admin/AdminInventoryPage';
import AdminCompatibilityPage from './admin/AdminCompatibilityPage';
import AdminOrdersPage from './admin/AdminOrdersPage';
import AdminBookingsPage from './admin/AdminBookingsPage';
import AdminExchangePage from './admin/AdminExchangePage';
import AdminWarrantyPage from './admin/AdminWarrantyPage';
import AdminCustomersPage from './admin/AdminCustomersPage';
import AdminOffersReviewsPage from './admin/AdminOffersReviewsPage';
import AdminEnquiriesPage from './admin/AdminEnquiriesPage';
import AdminReportsPage from './admin/AdminReportsPage';
import AdminDatabasePage from './admin/AdminDatabasePage';
import AdminSettingsPage from './admin/AdminSettingsPage';

function RequireAuth({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function RequireAdmin({ children }) {
  const { isAuthenticated, isAdmin } = useAuth();
  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <Routes>
      {/* Customer Website */}
      <Route element={<CustomerLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/products/:slug" element={<ProductDetailPage />} />
        <Route path="/find-battery" element={<FindBatteryPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/order-confirmation/:orderNumber" element={<OrderConfirmationPage />} />
        <Route path="/book-service" element={<BookServicePage />} />
        <Route path="/exchange" element={<ExchangePage />} />
        <Route path="/warranty" element={<WarrantyPage />} />
        <Route path="/offers" element={<OffersPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/track-order" element={<TrackOrderPage />} />
        <Route path="/login" element={<CustomerLoginPage />} />
        <Route path="/register" element={<CustomerLoginPage />} />
        <Route path="/pune/:topic" element={<PuneSeoLandingPage />} />
        <Route
          path="/account"
          element={
            <RequireAuth>
              <CustomerAccountPage />
            </RequireAuth>
          }
        />
      </Route>

      {/* Admin Portal */}
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route
        path="/admin"
        element={
          <RequireAdmin>
            <AdminLayout />
          </RequireAdmin>
        }
      >
        <Route index element={<AdminDashboardPage />} />
        <Route path="products" element={<AdminProductsPage />} />
        <Route path="categories-brands" element={<AdminCategoriesBrandsPage />} />
        <Route path="inventory" element={<AdminInventoryPage />} />
        <Route path="compatibility" element={<AdminCompatibilityPage />} />
        <Route path="orders" element={<AdminOrdersPage />} />
        <Route path="bookings" element={<AdminBookingsPage />} />
        <Route path="exchange" element={<AdminExchangePage />} />
        <Route path="warranty" element={<AdminWarrantyPage />} />
        <Route path="customers" element={<AdminCustomersPage />} />
        <Route path="offers-reviews" element={<AdminOffersReviewsPage />} />
        <Route path="enquiries" element={<AdminEnquiriesPage />} />
        <Route path="reports" element={<AdminReportsPage />} />
        <Route path="database" element={<AdminDatabasePage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
