import { Link, Navigate } from 'react-router-dom';
import AdminLayout from '../../components/layout/AdminLayout';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { useAdmin } from '../../hooks/useAdmin';

const Dashboard = () => {
  const { isAuthenticated, loading, admin, logout } = useAdmin();

  if (loading) return <LoadingSpinner className="py-20" />;
  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;

  return (
    <AdminLayout>
      <div>
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="font-display text-display-3 font-semibold text-cream">Dashboard</h1>
            <p className="text-sm text-muted font-body mt-1">
              Welcome back, {admin?.username}
            </p>
          </div>
          <button
            onClick={logout}
            className="text-xs font-body font-medium uppercase tracking-wider text-red-400 hover:text-red-300 transition-colors"
          >
            Sign Out
          </button>
        </div>

        {/* Quick Stats */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            to="/admin/products"
            className="border border-gold-soft/20 bg-ink-raised p-6 transition-colors hover:border-gold-soft/50"
            style={{ borderRadius: '3px' }}
          >
            <div className="mb-3 inline-flex items-center justify-center w-10 h-10 border border-gold-soft/20" style={{ borderRadius: '2px' }}>
              <span className="text-gold text-sm">◆</span>
            </div>
            <h3 className="text-xs font-body font-medium uppercase tracking-wider text-muted">Products</h3>
            <p className="mt-1 text-xl font-display font-semibold text-cream">Manage</p>
          </Link>
          <Link
            to="/admin/orders"
            className="border border-gold-soft/20 bg-ink-raised p-6 transition-colors hover:border-gold-soft/50"
            style={{ borderRadius: '3px' }}
          >
            <div className="mb-3 inline-flex items-center justify-center w-10 h-10 border border-gold-soft/20" style={{ borderRadius: '2px' }}>
              <span className="text-gold text-sm">◆</span>
            </div>
            <h3 className="text-xs font-body font-medium uppercase tracking-wider text-muted">Orders</h3>
            <p className="mt-1 text-xl font-display font-semibold text-cream">Manage</p>
          </Link>
        </div>

        {/* Quick Links */}
        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            to="/admin/products"
            className="card flex items-center gap-4 p-6 transition-colors"
          >
            <span className="text-gold text-lg">◇</span>
            <div>
              <h3 className="font-body font-semibold text-cream">Product Management</h3>
              <p className="text-sm text-muted">Add, edit, or remove products</p>
            </div>
          </Link>
          <Link
            to="/admin/orders"
            className="card flex items-center gap-4 p-6 transition-colors"
          >
            <span className="text-gold text-lg">◇</span>
            <div>
              <h3 className="font-body font-semibold text-cream">Order Management</h3>
              <p className="text-sm text-muted">View and update order status</p>
            </div>
          </Link>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Dashboard;
