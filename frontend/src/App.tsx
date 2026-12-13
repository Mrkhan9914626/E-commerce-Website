import { Routes, Route } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { AdminProvider } from './context/AdminContext';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import ScrollToTop from './components/layout/ScrollToTop';
import WhatsAppButton from './components/layout/WhatsAppButton';
import { Suspense, lazy } from 'react';
import LoadingSpinner from './components/ui/LoadingSpinner';
import ProtectedRoute from './components/layout/ProtectedRoute';

// Lazy-loaded routes
const Home = lazy(() => import('./routes/Home'));
const Products = lazy(() => import('./routes/Products'));
const ProductDetail = lazy(() => import('./routes/ProductDetail'));
const Cart = lazy(() => import('./routes/Cart'));
const Checkout = lazy(() => import('./routes/Checkout'));
const OrderConfirmation = lazy(() => import('./routes/OrderConfirmation'));
const OrderLookup = lazy(() => import('./routes/OrderLookup'));
const About = lazy(() => import('./routes/About'));
const FAQ = lazy(() => import('./routes/FAQ'));
const ReturnPolicy = lazy(() => import('./routes/ReturnPolicy'));
const Privacy = lazy(() => import('./routes/Privacy'));
const Terms = lazy(() => import('./routes/Terms'));
const Contact = lazy(() => import('./routes/Contact'));
const Review = lazy(() => import('./routes/Review'));
const ContactMessages = lazy(() => import('./routes/admin/ContactMessages'));
const AdminLogin = lazy(() => import('./routes/admin/Login'));
const ChangePassword = lazy(() => import('./routes/admin/ChangePassword'));
const AdminDashboard = lazy(() => import('./routes/admin/Dashboard'));
const ProductManagement = lazy(() => import('./routes/admin/ProductManagement'));
const OrderManagement = lazy(() => import('./routes/admin/OrderManagement'));
const FrequentCustomers = lazy(() => import('./routes/admin/FrequentCustomers'));
const AdminReviews = lazy(() => import('./routes/admin/Reviews'));
const NotFound = lazy(() => import('./routes/NotFound'));

function App() {
  return (
    <CartProvider>
      <AdminProvider>
        <div className="flex min-h-screen flex-col">
          <ScrollToTop />
          <WhatsAppButton />
          <Header />
          <main className="flex-1">
            <Suspense fallback={<LoadingSpinner />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/faq" element={<FAQ />} />
                <Route path="/return-policy" element={<ReturnPolicy />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/review" element={<Review />} />
                <Route path="/products" element={<Products />} />
                <Route path="/products/:id" element={<ProductDetail />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/order-confirmation" element={<OrderConfirmation />} />
                <Route path="/order-confirmation/:orderId" element={<OrderConfirmation />} />
                <Route path="/order-lookup" element={<OrderLookup />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin/change-password" element={<ProtectedRoute><ChangePassword /></ProtectedRoute>} />
                <Route path="/admin/contact-messages" element={<ProtectedRoute><ContactMessages /></ProtectedRoute>} />
                <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
                <Route path="/admin/products" element={<ProtectedRoute><ProductManagement /></ProtectedRoute>} />
                <Route path="/admin/orders" element={<ProtectedRoute><OrderManagement /></ProtectedRoute>} />
                <Route path="/admin/frequent-customers" element={<ProtectedRoute><FrequentCustomers /></ProtectedRoute>} />
                <Route path="/admin/reviews" element={<ProtectedRoute><AdminReviews /></ProtectedRoute>} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
        </div>
      </AdminProvider>
    </CartProvider>
  );
}

export default App;
