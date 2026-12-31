import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { roleHome, useAuth } from '../../context/AuthContext.jsx';
import { FullScreenLoader } from '../ui/Spinner.jsx';

export default function ProtectedRoute({ roles }) {
  const { user, initializing } = useAuth();
  const location = useLocation();

  if (initializing) {
    return <FullScreenLoader />;
  }

  if (!user) {
    const from = `${location.pathname}${location.search}`;
    return <Navigate to="/login" replace state={{ from }} />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={roleHome(user.role)} replace />;
  }

  return <Outlet />;
}
