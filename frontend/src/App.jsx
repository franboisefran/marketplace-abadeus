import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register'; 
import DashboardLayout from './layouts/DashboardLayout';
import AdminDashboard from './pages/AdminDashboard';
import MerchantDashboard from './pages/MerchantDashboard';
import MerchantProducts from './pages/MerchantProducts';
import MerchantStore from './pages/MerchantStore';
import MerchantOrders from './pages/MerchantOrders';
import StoresClient from './pages/StoresClient';
import HomeClient from './pages/HomeClient';
import ProductDetailsClient from './pages/ProductDetailsClient';
import StoreDetailsClient from './pages/StoreDetailsClient';
import { CartProvider } from './contexts/CartContext';
import CartClient from './pages/CartClient';
import CheckoutClient from './pages/CheckoutClient';
import OrdersClient from './pages/OrdersClient';
import ProfileClient from './pages/ProfileClient';

import { Toaster } from 'sonner';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Toaster position="top-right" richColors />
          <Routes>
            {/* ROTAS PÚBLICAS */}
            <Route path="/" element={<HomeClient />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/stores" element={<StoresClient />} />
            <Route path="/product/:id" element={<ProductDetailsClient />} />
            <Route path="/store/:id" element={<StoreDetailsClient />} />
            <Route path="/cart" element={<CartClient />} />

            {/* ROTA DO ADMIN */}
            <Route path="/admin/dashboard" element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <DashboardLayout>
                  <AdminDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            } />

            {/* ROTAS DO LOJISTA */}
            <Route path="/merchant/dashboard" element={
              <ProtectedRoute allowedRoles={['MERCHANT']}>
                <DashboardLayout>
                  <MerchantDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            } />
            <Route path="/merchant/products" element={
              <ProtectedRoute allowedRoles={['MERCHANT']}>
                <DashboardLayout>
                  <MerchantProducts />
                </DashboardLayout>
              </ProtectedRoute>
            } />
            <Route path="/merchant/stores" element={
              <ProtectedRoute allowedRoles={['MERCHANT']}>
                <DashboardLayout>
                  <MerchantStore />
                </DashboardLayout>
              </ProtectedRoute>
            } />
            <Route path="/merchant/orders" element={
              <ProtectedRoute allowedRoles={['MERCHANT']}>
                <DashboardLayout>
                  <MerchantOrders />
                </DashboardLayout>
              </ProtectedRoute>
            } />

            {/* ROTAS EXCLUSIVAS DO CLIENTE LOGADO */}
            <Route path="/dashboard" element={
              <ProtectedRoute allowedRoles={['CLIENT']}>
                <DashboardLayout>
                  <h1>Painel do cliente</h1>
                </DashboardLayout>
              </ProtectedRoute>
            } />
            
            {/* ROTA DE PERFIL */}
            <Route path="/profile" element={
              <ProtectedRoute allowedRoles={['CLIENT']}>
                <ProfileClient />
              </ProtectedRoute>
            } />

            <Route path="/checkout" element={
              <ProtectedRoute allowedRoles={['CLIENT']}>
                <CheckoutClient />
              </ProtectedRoute>
            } />

            <Route path="/orders" element={
              <ProtectedRoute allowedRoles={['CLIENT']}>
                <OrdersClient /> 
              </ProtectedRoute>
            } />
                        
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;