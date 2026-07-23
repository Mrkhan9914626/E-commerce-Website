import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { useAdmin } from '../../hooks/useAdmin';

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
      // Error is already set in context
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="mb-10 text-center">
          <div className="mb-4 inline-flex items-center justify-center w-14 h-14 border border-gold-soft/30" style={{ borderRadius: '2px' }}>
            <span className="text-gold text-xl">◆</span>
          </div>
          <h1 className="font-display text-display-2 font-semibold text-cream">Admin Login</h1>
          <p className="mt-2 text-sm text-muted font-body">Al-Noor Perfumes Dashboard</p>
        </div>

        <form onSubmit={handleSubmit} className="border border-gold-soft/20 bg-ink-raised p-8" style={{ borderRadius: '3px' }}>
          {error && (
            <div className="mb-4 border border-red-800 bg-red-900/20 p-3 text-sm text-red-300" style={{ borderRadius: '2px' }}>{error}</div>
          )}

          <div className="space-y-5">
            <Input
              label="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              autoComplete="username"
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
      </div>
    </div>
  );
};

export default AdminLogin;
