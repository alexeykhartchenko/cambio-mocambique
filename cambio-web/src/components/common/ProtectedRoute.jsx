import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Loader2 } from 'lucide-react';

const ProtectedRoute = ({ children, requiredRole, forbiddenRoles, redirectTo }) => {
  const { isAuthenticated, userProfile, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-100 to-amber-50 shadow-lg dark:from-amber-950/50 dark:to-amber-900/30">
            <Loader2 className="h-7 w-7 animate-spin text-amber-600 dark:text-amber-400" />
          </div>
          <div className="space-y-1 text-center">
            <p className="text-sm font-bold text-gray-900 dark:text-white">Carregando sessão</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Verificando suas credenciais...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (forbiddenRoles?.includes(userProfile?.role)) {
    return <Navigate to={redirectTo || '/'} replace />;
  }

  if (requiredRole && userProfile?.role !== requiredRole && userProfile?.role !== 'admin') {
    return <Navigate to={redirectTo || '/'} replace />;
  }

  return children;
};

export default ProtectedRoute;
