import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/layout/AdminLayout';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { useAdmin } from '../../hooks/useAdmin';
import * as api from '../../services/api';

const ChangePassword = () => {
  const navigate = useNavigate();
  const { admin, isAuthenticated, loading: authLoading } = useAdmin();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [newUsername, setNewUsername] = useState(admin?.username || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (authLoading) return <AdminLayout><div /></AdminLayout>;
  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!currentPassword) {
      setError('Please enter your current password.');
      return;
    }

    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    if (!newUsername.trim()) {
      setError('Username cannot be empty.');
      return;
    }

    setSaving(true);
    try {
      await api.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
        new_username: newUsername.trim() !== admin?.username ? newUsername.trim() : undefined,
      });
      setSuccess(true);
      setTimeout(() => navigate('/admin', { replace: true }), 1500);
    } catch (err) {
      if (err instanceof api.ApiError) {
        setError(err.message);
      } else {
        setError('Failed to update password. Please try again.');
      }
    } finally {
      setSaving(false);
    }
  };

  if (success) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="mb-4 text-5xl">✅</div>
            <h1 className="mb-2 font-display text-2xl font-bold text-charcoal-800">
              Settings Updated
            </h1>
            <p className="text-charcoal-500">Redirecting to dashboard...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="mx-auto max-w-lg">
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold text-charcoal-800">Settings</h1>
          <p className="text-sm text-charcoal-500">Update your username and password</p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-xl border border-cream-200 bg-white p-6">
          {error && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>
          )}

          <div className="space-y-4">
            <Input
              label="Username"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              placeholder="admin"
              autoComplete="username"
            />
            <Input
              label="Current Password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              autoComplete="current-password"
            />
            <Input
              label="New Password (min. 8 characters)"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password"
              autoComplete="new-password"
            />
            <Input
              label="Confirm New Password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              autoComplete="new-password"
            />
            <Button type="submit" loading={saving} className="w-full" size="lg">
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
};

export default ChangePassword;
