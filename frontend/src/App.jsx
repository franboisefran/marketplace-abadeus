import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { RoleBasedRedirect } from './components/RoleBasedRedirect';
import Login from './pages/Login';
import Register from './pages/Register';
import DashboardLayout from './layouts/DashboardLayout';
import AdminDashboard from './pages/AdminDashboard';
import AdminClients from './pages/AdminClients';
import AdminStores from './pages/AdminStores';
import AdminOrders from './pages/AdminOrders';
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
import ChatClient from './pages/ChatClient';
import ChatMerchant from './pages/ChatMerchant';
import PaymentClient from './pages/PaymentClient';

import { Toaster } from 'sonner';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Toaster position="top-right" richColors />
          <Routes>
            {/* ROTAS PÚBLICAS (Apenas para não logados ou CLIENTES) */}
            <Route path="/" element={<RoleBasedRedirect><HomeClient /></RoleBasedRedirect>} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/stores" element={<RoleBasedRedirect><StoresClient /></RoleBasedRedirect>} />
            <Route path="/product/:id" element={<RoleBasedRedirect><ProductDetailsClient /></RoleBasedRedirect>} />
            <Route path="/store/:id" element={<RoleBasedRedirect><StoreDetailsClient /></RoleBasedRedirect>} />
            <Route path="/cart" element={<RoleBasedRedirect><CartClient /></RoleBasedRedirect>} />

            {/* ROTAS DO ADMIN */}
            <Route path="/admin/dashboard" element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <DashboardLayout>
                  <AdminDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/clients" element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <DashboardLayout>
                  <AdminClients />
                </DashboardLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/stores" element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <DashboardLayout>
                  <AdminStores />
                </DashboardLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/orders" element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <DashboardLayout>
                  <AdminOrders />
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
            <Route path="/merchant/chat" element={
              <ProtectedRoute allowedRoles={['MERCHANT']}>
                <ChatMerchant />
              </ProtectedRoute>
            } />

            {/* ROTAS EXCLUSIVAS DO CLIENTE LOGADO */}
            <Route path="/profile" element={
              <ProtectedRoute allowedRoles={['CLIENT']}>
                <ProfileClient />
              </ProtectedRoute>
            } />
            <Route path="/chat" element={
              <ProtectedRoute allowedRoles={['CLIENT']}>
                <ChatClient />
              </ProtectedRoute>
            } />

            <Route path="/checkout" element={
              <ProtectedRoute allowedRoles={['CLIENT']}>
                <CheckoutClient />
              </ProtectedRoute>
            } />

            <Route path="/payment/:orderId" element={
              <ProtectedRoute allowedRoles={['CLIENT']}>
                <PaymentClient />
              </ProtectedRoute>
            } />

            <Route path="/orders" element={
              <ProtectedRoute allowedRoles={['CLIENT']}>
                <OrdersClient /> 
              </ProtectedRoute>
            } />
            
            {/* REDIRECIONAMENTOS E ROTA NÃO ENCONTRADA */}
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/merchant" element={<Navigate to="/merchant/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
                        
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;