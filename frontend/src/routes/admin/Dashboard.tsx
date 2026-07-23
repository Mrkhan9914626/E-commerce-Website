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
            <h1 className="font-display text-2xl font-bold text-charcoal-800">Dashboard</h1>
            <p className="text-sm text-charcoal-500">
              Welcome back, {admin?.username}
            </p>
          </div>
          <button onClick={logout} className="text-sm text-red-500 hover:text-red-700">
            Sign Out
          </button>
        </div>

        {/* Quick Stats */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border border-cream-200 bg-white p-6">
            <div className="mb-2 text-3xl">🧴</div>
            <h3 className="text-sm font-medium text-charcoal-500">Products</h3>
            <p className="mt-1 text-2xl font-bold text-charcoal-800">Manage</p>
          </div>
          <div className="rounded-xl border border-cream-200 bg-white p-6">
            <div className="mb-2 text-3xl">📦</div>
            <h3 className="text-sm font-medium text-charcoal-500">Orders</h3>
            <p className="mt-1 text-2xl font-bold text-charcoal-800">Manage</p>
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            to="/admin/products"
            className="card flex items-center gap-4 p-6 transition-colors hover:border-gold-300"
          >
            <span className="text-2xl">🧴</span>
            <div>
              <h3 className="font-semibold text-charcoal-800">Product Management</h3>
              <p className="text-sm text-charcoal-500">Add, edit, or remove products</p>
            </div>
          </Link>
          <Link
            to="/admin/orders"
            className="card flex items-center gap-4 p-6 transition-colors hover:border-gold-300"
          >
            <span className="text-2xl">📦</span>
            <div>
              <h3 className="font-semibold text-charcoal-800">Order Management</h3>
              <p className="text-sm text-charcoal-500">View and update order status</p>
            </div>
          </Link>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Dashboard;
