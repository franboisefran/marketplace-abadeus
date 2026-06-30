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
    // Redireciona para um local seguro, ou para o dashboard comum dele
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
}