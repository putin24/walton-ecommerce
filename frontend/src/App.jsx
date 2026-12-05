import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { ShopProvider, useShop } from './context/ShopContext.jsx';
import HomePage from './pages/HomePage.jsx';
import ProductsPage from './pages/ProductsPage.jsx';
import ProductDetailPage from './pages/ProductDetailPage.jsx';
import CartPage from './pages/CartPage.jsx';
import CheckoutPage from './pages/CheckoutPage.jsx';
import AuthPage from './pages/AuthPage.jsx';
import OrdersPage from './pages/OrdersPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import OrderConfirmationPage from './pages/OrderConfirmationPage.jsx';
const AdminPage = lazy(() => import('./pages/AdminPage.jsx'));
const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage.jsx'));
const AdminLayout = lazy(() => import('./components/AdminLayout.jsx'));
const adminLoading = <main className="grid min-h-screen place-items-center bg-slate-100 text-sm text-slate-500">Loading Walton admin…</main>;

function ProtectedRoute({ children, admin = false }) {
    const { user, authLoading } = useShop();
    if (authLoading) return <main className="mx-auto max-w-[1360px] px-6 py-20 text-center text-slate-500 md:px-8 lg:px-10">Checking your account...</main>;
    if (!user) return <Navigate to={admin ? '/admin/login' : '/login'} replace />;
    if (admin && !['admin', 'superAdmin'].includes(user.role)) return <Navigate to="/" replace />;
    return children;
}

export default function App() {
    return <ShopProvider><BrowserRouter><Routes>
        <Route path="/admin/login" element={<Suspense fallback={adminLoading}><AdminLoginPage /></Suspense>} />
        <Route path="/admin" element={<ProtectedRoute admin><Suspense fallback={adminLoading}><AdminLayout><AdminPage /></AdminLayout></Suspense></ProtectedRoute>} />
        <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="products/:slug" element={<ProductDetailPage />} />
            <Route path="cart" element={<CartPage />} />
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="order-confirmation" element={<OrderConfirmationPage />} />
            <Route path="wishlist" element={<Navigate to="/profile?tab=wishlist" replace />} />
            <Route path="login" element={<AuthPage mode="login" />} />
            <Route path="register" element={<AuthPage mode="register" />} />
            <Route path="profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="orders" element={<Navigate to="/profile?tab=orders" replace />} />
            <Route path="orders/:id" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
            <Route path="*" element={<NotFoundPage />} />
        </Route>
    </Routes></BrowserRouter></ShopProvider>;
}
