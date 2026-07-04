import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function RoleBasedRedirect({ children }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }
  
  if (isAuthenticated) {
    if (user?.role === 'ADMIN') {
      return <Navigate to="/admin/dashboard" replace />;
    }
    if (user?.role === 'MERCHANT') {
      return <Navigate to="/merchant/dashboard" replace />;
    }
  }
  
  return children;
}
