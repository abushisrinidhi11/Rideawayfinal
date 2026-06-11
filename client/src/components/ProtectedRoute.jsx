import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, roles = [] }) => {
  const { user, loading } = useAuth();

  console.log('ProtectedRoute check:', { loading, user, roles, userRole: user?.role });

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (!user) {
    console.warn('ProtectedRoute: No user, redirecting to /login');
    return <Navigate to="/login" />;
  }

  const userRole = user.role || 'renter';
  console.log('ProtectedRoute: userRole =', userRole, 'allowed roles =', roles);
  
  if (roles.length > 0 && !roles.includes(userRole)) {
    console.warn('ProtectedRoute: role mismatch', { expected: roles, actual: userRole });
    // If user has no role and trying to access renter-only route, allow it
    if (!user.role && roles.includes('renter')) {
      console.log('ProtectedRoute: Allowing access for user without role to renter route');
      return children;
    }
    return <Navigate to="/" />;
  }

  console.log('ProtectedRoute: Access granted');
  return children;
};

export default ProtectedRoute;
