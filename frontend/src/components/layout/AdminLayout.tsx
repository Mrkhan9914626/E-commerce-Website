import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

interface AdminLayoutProps {
  children: React.ReactNode;
}

const AdminLayout = ({ children }: AdminLayoutProps) => {
  const location = useLocation();

  const navItems = [
    { to: '/admin', label: 'Dashboard', icon: '📊' },
    { to: '/admin/products', label: 'Products', icon: '🧴' },
    { to: '/admin/orders', label: 'Orders', icon: '📦' },
    { to: '/admin/change-password', label: 'Settings', icon: '⚙️' },
  ];

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      {/* Sidebar */}
      <aside className="hidden w-64 border-r border-cream-200 bg-white md:block">
        <nav className="p-4">
          <h3 className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-charcoal-400">
            Admin Panel
          </h3>
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  end={item.to === '/admin'}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    location.pathname === item.to
                      ? 'bg-gold-50 text-gold-700'
                      : 'text-charcoal-600 hover:bg-cream-100'
                  }`}
                >
                  <span>{item.icon}</span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      {/* Mobile Nav */}
      <div className="flex w-full flex-col">
        <div className="flex border-b border-cream-200 bg-white md:hidden">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              end={item.to === '/admin'}
              className={`flex-1 px-3 py-3 text-center text-xs font-medium ${
                location.pathname === item.to
                  ? 'border-b-2 border-gold-400 text-gold-700'
                  : 'text-charcoal-500'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="flex-1 p-4 lg:p-8">{children}</div>
      </div>
    </div>
  );
};

export default AdminLayout;
