import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/** Sends signed-out visitors to /login, then back here after they sign in. */
export default function RequireAuth({ children }) {
  const { isAuthenticated, signedOut } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    return signedOut ? <Navigate to="/" replace /> : <Navigate to="/login" replace state={{ from: location }} />;
  }
  return children;
}
