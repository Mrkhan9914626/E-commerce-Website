import { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAdmin } from '../../hooks/useAdmin';

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: '◆' },
  { to: '/admin/products', label: 'Products', icon: '◇' },
  { to: '/admin/orders', label: 'Orders', icon: '◇' },
  { to: '/admin/frequent-customers', label: 'Frequent Customers', icon: '◆' },
  { to: '/admin/reviews', label: 'Reviews', icon: '◇' },
  { to: '/admin/contact-messages', label: 'Messages', icon: '◇' },
  { to: '/admin/change-password', label: 'Settings', icon: '◇' },
];

interface AdminLayoutProps {
  children: React.ReactNode;
}

const AdminLayout = ({ children }: AdminLayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { admin, logout } = useAdmin();

  // Close sidebar on navigation (mobile)
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    setLogoutError(null);
    try {
      await logout();
      navigate('/admin/login');
    } catch {
      setLogoutError('Sign out failed. Please try again.');
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-ink">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col border-r border-gold-soft/10 bg-[#0d0f16] transition-transform duration-300 ease-out lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ top: '4rem' }}
      >
        {/* Logo area */}
        <div className="flex items-center gap-3 border-b border-gold-soft/10 px-6 py-5">
          <div className="flex h-9 w-9 items-center justify-center bg-gold" style={{ borderRadius: '2px' }}>
            <span className="text-xs font-bold text-ink">AN</span>
          </div>
          <div>
            <h2 className="font-display text-sm font-semibold tracking-wider text-cream">
              AL-NOOR
            </h2>
            <p className="text-[10px] font-body font-medium uppercase tracking-[0.15em] text-muted">
              Admin Panel
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const isActive =
                item.to === '/admin'
                  ? location.pathname === '/admin'
                  : location.pathname.startsWith(item.to);

              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/admin'}
                    className={`flex items-center gap-3 rounded-sm px-4 py-2.5 text-sm font-body transition-all duration-200 ${
                      isActive
                        ? 'bg-gold/10 text-gold'
                        : 'text-[#9a9488] hover:bg-gold/5 hover:text-gold'
                    }`}
                  >
                    <span className={`text-xs ${isActive ? 'text-gold' : 'text-muted'}`}>
                      {item.icon}
                    </span>
                    <span className="font-medium tracking-wide">{item.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Admin info & logout */}
        <div className="border-t border-gold-soft/10 px-4 py-4">
          {logoutError && <p role="alert" className="mb-2 text-sm text-red-400">{logoutError}</p>}
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gold/20 text-xs font-semibold text-gold">
              {admin?.username?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-medium text-cream">
                {admin?.username || 'Admin'}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="rounded-sm p-1.5 text-muted transition-colors hover:bg-gold/5 hover:text-red-400"
              title="Sign Out"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top header bar */}
        <header className="flex h-16 items-center justify-between border-b border-gold-soft/15 bg-[#12141c] px-4 lg:px-8">
          {/* Left: hamburger + page title */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-sm p-2 text-muted transition-colors hover:bg-gold/5 hover:text-gold lg:hidden"
              aria-label="Open sidebar"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <h1 className="font-display text-lg font-semibold text-cream">
              {navItems.find(
                (i) =>
                  i.to === '/admin'
                    ? location.pathname === '/admin'
                    : location.pathname.startsWith(i.to),
              )?.label || 'Dashboard'}
            </h1>
          </div>

          {/* Right: empty — removed search, notifications, avatar */}
        </header>

        {/* Page content */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-8">{children}</div>
      </div>
    </div>
  );
};

export default AdminLayout;
