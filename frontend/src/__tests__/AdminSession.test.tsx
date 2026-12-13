import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AdminProvider } from '../context/AdminContext';
import ProtectedRoute from '../components/layout/ProtectedRoute';

/**
 * Regression test for C8 (September 2026 audit).
 *
 * Every admin page guards with `if (authLoading) <spinner/>; if
 * (!isAuthenticated) <Navigate to="/admin/login"/>`. Before the fix,
 * checkSession() never called setLoading, so `loading` started false and
 * stayed false while GET /admin/me was still in flight. The guard therefore
 * saw loading=false, isAuthenticated=false and redirected an admin who was
 * genuinely signed in — on every page refresh.
 */

// Exercises the real ProtectedRoute, which now guards every admin route.
const renderProbe = () =>
  render(
    <MemoryRouter initialEntries={['/admin']}>
      <AdminProvider>
        <Routes>
          <Route path="/admin/login" element={<div>REDIRECTED_TO_LOGIN</div>} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <div>ADMIN_CONTENT</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </AdminProvider>
    </MemoryRouter>,
  );

describe('Admin session restoration', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('does not redirect while the session check is still in flight', async () => {
    let resolveMe: (value: unknown) => void = () => {};
    const pending = new Promise((resolve) => {
      resolveMe = resolve;
    });

    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        pending.then(() => ({
          ok: true,
          status: 200,
          json: async () => ({ id: '1', username: 'admin', must_change_password: false }),
        })),
      ),
    );

    renderProbe();

    // The critical assertion: an in-flight session check must NOT read as
    // "not authenticated".
    expect(screen.queryByText('REDIRECTED_TO_LOGIN')).not.toBeInTheDocument();
    expect(screen.queryByText('ADMIN_CONTENT')).not.toBeInTheDocument();

    resolveMe(undefined);
    await waitFor(() => expect(screen.getByText('ADMIN_CONTENT')).toBeInTheDocument());
  });

  it('redirects once the session check confirms there is no session', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: false,
        status: 401,
        json: async () => ({ detail: { error: { code: 'UNAUTHORIZED', message: 'no' } } }),
      })),
    );

    renderProbe();

    await waitFor(() =>
      expect(screen.getByText('REDIRECTED_TO_LOGIN')).toBeInTheDocument(),
    );
  });

  it('refreshes an expired access token and replays the request', async () => {
    const calls: string[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        calls.push(url);
        if (url.endsWith('/admin/refresh')) {
          return { ok: true, status: 200, json: async () => ({ message: 'ok' }) };
        }
        // First /admin/me is expired; after the refresh it succeeds.
        const alreadyRefreshed = calls.includes('/api/admin/refresh');
        if (!alreadyRefreshed) {
          return {
            ok: false,
            status: 401,
            json: async () => ({ detail: { error: { code: 'TOKEN_INVALID', message: 'expired' } } }),
          };
        }
        return {
          ok: true,
          status: 200,
          json: async () => ({ id: '1', username: 'admin', must_change_password: false }),
        };
      }),
    );

    renderProbe();

    await waitFor(() => expect(screen.getByText('ADMIN_CONTENT')).toBeInTheDocument());
    expect(calls).toContain('/api/admin/refresh');
  });
});
