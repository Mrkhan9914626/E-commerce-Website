import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AdminProvider } from '../context/AdminContext';
import ProtectedRoute from '../components/layout/ProtectedRoute';

/**
 * Regression test for I22 (September 2026 audit).
 *
 * The auth guard used to be three lines copy-pasted into each admin page, and
 * the contact-messages page was missing them entirely. These cover the single
 * ProtectedRoute that now wraps every admin route.
 */

const adminProfile = (mustChangePassword: boolean) => ({
  id: '1',
  username: 'admin',
  must_change_password: mustChangePassword,
});

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AdminProvider>
        <Routes>
          <Route path="/admin/login" element={<div>LOGIN</div>} />
          <Route
            path="/admin/change-password"
            element={
              <ProtectedRoute>
                <div>CHANGE_PASSWORD</div>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <ProtectedRoute>
                <div>ORDERS</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </AdminProvider>
    </MemoryRouter>,
  );

const stubMe = (profile: object | null) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () =>
      profile
        ? { ok: true, status: 200, json: async () => profile }
        : {
            ok: false,
            status: 401,
            json: async () => ({ detail: { error: { code: 'UNAUTHORIZED', message: 'no' } } }),
          },
    ),
  );

describe('ProtectedRoute', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('sends an anonymous visitor to the login page', async () => {
    stubMe(null);
    renderAt('/admin/orders');
    await waitFor(() => expect(screen.getByText('LOGIN')).toBeInTheDocument());
    expect(screen.queryByText('ORDERS')).not.toBeInTheDocument();
  });

  it('lets an authenticated admin through', async () => {
    stubMe(adminProfile(false));
    renderAt('/admin/orders');
    await waitFor(() => expect(screen.getByText('ORDERS')).toBeInTheDocument());
  });

  it('forces a password change before anything else, matching the API', async () => {
    stubMe(adminProfile(true));
    renderAt('/admin/orders');
    await waitFor(() => expect(screen.getByText('CHANGE_PASSWORD')).toBeInTheDocument());
    expect(screen.queryByText('ORDERS')).not.toBeInTheDocument();
  });

  it('does not loop when already on the change-password page', async () => {
    stubMe(adminProfile(true));
    renderAt('/admin/change-password');
    await waitFor(() => expect(screen.getByText('CHANGE_PASSWORD')).toBeInTheDocument());
  });
});
