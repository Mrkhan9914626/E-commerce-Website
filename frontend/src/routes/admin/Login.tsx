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
        <div className="mb-8 text-center">
          <div className="mb-3 text-4xl">🪔</div>
          <h1 className="font-display text-2xl font-bold text-charcoal-800">Admin Login</h1>
          <p className="mt-1 text-sm text-charcoal-500">Al-Noor Perfumes Dashboard</p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-xl border border-cream-200 bg-white p-6">
          {error && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>
          )}

          <div className="space-y-4">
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
