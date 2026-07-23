import { NavLink, useLocation } from 'react-router-dom';

interface AdminLayoutProps {
  children: React.ReactNode;
}

const AdminLayout = ({ children }: AdminLayoutProps) => {
  const location = useLocation();

  const navItems = [
    { to: '/admin', label: 'Dashboard' },
    { to: '/admin/products', label: 'Products' },
    { to: '/admin/orders', label: 'Orders' },
    { to: '/admin/contact-messages', label: 'Messages' },
    { to: '/admin/change-password', label: 'Settings' },
  ];

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      {/* Sidebar */}
      <aside className="hidden w-64 border-r border-gold-soft bg-ink-raised md:block">
        <nav className="p-4">
          <h3 className="mb-4 px-3 text-xs font-body font-medium uppercase tracking-wider text-gold">
            Admin Panel
          </h3>
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/admin'}
                  className={`flex items-center gap-3 px-3 py-2 text-sm font-body transition-colors ${
                    location.pathname === item.to
                      ? 'text-gold bg-gold-soft/10'
                      : 'text-muted hover:text-gold hover:bg-gold-soft/5'
                  }`}
                  style={{ borderRadius: '2px' }}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      {/* Mobile Nav */}
      <div className="flex w-full flex-col">
        <div className="flex border-b border-gold-soft bg-ink-raised md:hidden">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/admin'}
              className={`flex-1 px-3 py-3 text-center text-xs font-body font-medium uppercase tracking-wider ${
                location.pathname === item.to
                  ? 'text-gold border-b border-gold'
                  : 'text-muted'
              }`}
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        <div className="flex-1 p-4 lg:p-8">{children}</div>
      </div>
    </div>
  );
};

export default AdminLayout;
