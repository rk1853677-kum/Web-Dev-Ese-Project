import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export function ProtectedRoute({ children }) {
  const { account, loading } = useAuth();

  if (loading) {
    return <div className="loading-screen">Loading your portal...</div>;
  }

  if (!account) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
