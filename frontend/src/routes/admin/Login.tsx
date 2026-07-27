import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { useAdmin } from '../../hooks/useAdmin';
import * as api from '../../services/api';

const AdminLogin = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated, loading, mustChangePassword } = useAdmin();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Redirect if already authenticated
  if (isAuthenticated) {
    if (mustChangePassword) {
      navigate('/admin/change-password', { replace: true });
    } else {
      navigate('/admin', { replace: true });
    }
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password.');
      return;
    }

    try {
      await login(username, password);
      // Redirect based on must_change_password — checked on next render
    } catch (err) {
      if (err instanceof api.ApiError && err.code === 'RATE_LIMITED') {
        setError('Too many requests. Please try again in a while.');
      } else {
        setError('Incorrect Username or Password');
      }
    }
  };

  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden px-4">
      {/* Background layer */}
      <div
        className="pointer-events-none fixed inset-0 opacity-40"
        style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0L60 30L30 60L0 30Z' stroke='rgba(212,175,90,0.08)' fill='none' stroke-width='0.5'/%3E%3Cpath d='M0 0L60 60M60 0L0 60' stroke='rgba(212,175,90,0.06)' stroke-width='0.5'/%3E%3C/svg%3E")` }}
      />
      {/* Radial glow */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(212,175,90,0.06)_0%,_transparent_70%)]" />

      <div className="fade-in w-full max-w-md">
        {/* Brand header */}
        <div className="mb-10 text-center">
          <h1 className="font-display text-display-2 font-semibold text-cream tracking-display">
            Admin Login
          </h1>
          <p className="mt-2 text-sm text-muted font-body tracking-wide">
            Al-Noor Perfumes Dashboard
          </p>
        </div>

        {/* Ornament */}
        <div className="ornament mb-8">
          <span className="text-gold text-[10px] font-display tracking-widest uppercase">Access</span>
        </div>

        {/* Login form */}
        <form
          onSubmit={handleSubmit}
          className="border-2 border-gold-700/80 bg-ink-raised p-8"
          style={{ borderRadius: '3px' }}
          noValidate
        >
          {error && (
            <div className="mb-5 flex items-start gap-3 border border-red-800 bg-red-900/20 p-3 text-sm text-red-300" style={{ borderRadius: '2px' }}>
              <svg className="mt-0.5 h-4 w-4 shrink-0 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-5">
            <Input
              label="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              autoComplete="username"
              autoFocus
            />
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
            />
            <Button type="submit" loading={loading} className="w-full" size="lg">
              Sign In
            </Button>
          </div>
        </form>

        {/* Back to store link */}
        <div className="mt-8 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-body font-medium uppercase tracking-wider text-muted transition-colors hover:text-gold"
          >
            <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
            Back to store
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
