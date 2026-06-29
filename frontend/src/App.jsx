import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register'; 
import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import MerchantDashboard from './pages/MerchantDashboard';
import UnderConstruction from './pages/UnderConstruction';
import './App.css';


function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <Dashboard />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/admin/dashboard" 
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <AdminDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/painel-lojista" 
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <MerchantDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/produtos" 
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <UnderConstruction title="Produtos" />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/pedidos" 
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <UnderConstruction title="Pedidos" />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/lojas" 
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <UnderConstruction title="Negócios Locais" />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/categorias" 
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <UnderConstruction title="Categorias" />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/usuarios" 
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <UnderConstruction title="Usuários" />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
