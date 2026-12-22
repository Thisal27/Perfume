import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Button from '../ui/Button';

/** Admin pages: signed-out visitors go to /login, customers see a notice. */
export default function RequireAdmin({ children }) {
  const { user, signedOut } = useAuth();
  const location = useLocation();
  if (!user) return signedOut ? <Navigate to="/" replace /> : <Navigate to="/login" replace state={{ from: location }} />;
  if (user.role !== 'admin') {
    return (
      <section className="container-luxe flex min-h-[70vh] flex-col items-center justify-center pt-24 text-center">
        <h1 className="font-serif text-4xl text-ivory">Admins only</h1>
        <p className="mt-4 max-w-md text-[15px] text-mist">Your account doesn't have access to the admin dashboard.</p>
        <Button to="/" className="mt-10">Back home</Button>
      </section>
    );
  }
  return children;
}
