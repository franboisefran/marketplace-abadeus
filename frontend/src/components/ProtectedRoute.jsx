import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function ProtectedRoute({ children, allowedRoles }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="container">
        <h2>Loading session...</h2>
      </div>
    );
  }
  
  // Se não está logado, vai pro Login
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // Se a rota exige roles específicas e o usuário não tem nenhuma delas
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    if (user?.role === 'ADMIN') return <Navigate to="/admin/dashboard" replace />;
    if (user?.role === 'MERCHANT') return <Navigate to="/merchant/dashboard" replace />;
    
    // Para clientes e usuários sem role válida, volta para a home
    return <Navigate to="/" replace />;
  }
  
  return children;
}