import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/layout/AdminLayout';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { useAdmin } from '../../hooks/useAdmin';
import * as api from '../../services/api';

const ChangePassword = () => {
  const navigate = useNavigate();
  const { admin, checkSession } = useAdmin();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [newUsername, setNewUsername] = useState(admin?.username || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);


  // Show the confirmation briefly, then move on. Cleaning up the timer stops
  // a late navigate() firing after the component has gone.
  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => navigate('/admin', { replace: true }), 1500);
    return () => clearTimeout(timer);
  }, [success, navigate]);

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
      // Refresh the session before navigating: the guard reads
      // must_change_password from context, and a stale `true` would bounce the
      // admin straight back to this form.
      await checkSession();
      setSuccess(true);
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
            <div className="mb-4 inline-flex items-center justify-center w-14 h-14 border border-gold-soft/30" style={{ borderRadius: '50%' }}>
              <span className="text-gold text-xl">◆</span>
            </div>
            <h1 className="mb-2 font-display text-display-3 font-semibold text-cream">
              Settings Updated
            </h1>
            <p className="text-muted font-body">Redirecting to dashboard...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="mx-auto max-w-lg">
        <div className="mb-8">
          <h1 className="font-display text-display-3 font-semibold text-cream">Settings</h1>
          <p className="text-sm text-muted font-body mt-1">Update your username and password</p>
        </div>

        <form onSubmit={handleSubmit} className="border border-gold-soft/20 bg-ink-raised p-6 sm:p-8" style={{ borderRadius: '3px' }}>
          {error && (
            <div className="mb-4 border border-red-800 bg-red-900/20 p-3 text-sm text-red-300" style={{ borderRadius: '2px' }}>{error}</div>
          )}

          <div className="space-y-5">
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
