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

import { Toaster } from 'sonner';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" richColors />
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Rota do Admin */}
          <Route path="/admin/dashboard" element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <DashboardLayout>
                <AdminDashboard />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          {/* Rotas do Lojista */}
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

          {/* Rota de Pedidos do Lojista */}
          <Route path="/merchant/orders" element={
            <ProtectedRoute allowedRoles={['MERCHANT']}>
              <DashboardLayout>
                <MerchantOrders />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          {/* Rota do Cliente */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <DashboardLayout>
                <h1>Painel do cliente</h1>
              </DashboardLayout>
            </ProtectedRoute>
          } />
          
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;