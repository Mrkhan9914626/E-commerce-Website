import { Navigate, useLocation } from 'react-router-dom';
import { useAdmin } from '../../hooks/useAdmin';
import LoadingSpinner from '../ui/LoadingSpinner';

/**
 * Single auth guard for the admin area.
 *
 * This replaces the same three lines copy-pasted into five separate pages —
 * a pattern that had already gone wrong once: the contact-messages page was
 * missing its guard entirely. Wrapping the routes makes omission impossible.
 */
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, loading, mustChangePassword } = useAdmin();
  const location = useLocation();

  // `loading` covers the in-flight session check. Redirecting while it is
  // still running would bounce an admin who is genuinely signed in.
  if (loading) return <LoadingSpinner className="py-20" />;

  if (!isAuthenticated) {
    // Remember where they were headed so login can send them back.
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  // The API rejects every other admin route until the seeded password is
  // changed, so send them there rather than letting pages 403.
  if (mustChangePassword && location.pathname !== '/admin/change-password') {
    return <Navigate to="/admin/change-password" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
