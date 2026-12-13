import { describe, it, expect, vi, afterEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { AdminProvider, useAdminContext } from '../context/AdminContext';

const Probe = () => {
  const { isAuthenticated, logout } = useAdminContext();
  const [failed, setFailed] = useState(false);
  return <>
    <span>{isAuthenticated ? 'signed in' : 'signed out'}</span>
    <button onClick={() => logout().catch(() => setFailed(true))}>Sign out</button>
    {failed && <span>logout failed</span>}
  </>;
};

describe('failed admin logout', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('keeps the active session visible when revocation fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
      if (url.endsWith('/admin/logout')) throw new Error('network offline');
      return { ok: true, status: 200, json: async () => ({ id: '1', username: 'admin', must_change_password: false }) };
    }));

    render(<AdminProvider><Probe /></AdminProvider>);
    await waitFor(() => expect(screen.getByText('signed in')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    await waitFor(() => expect(screen.getByText('logout failed')).toBeInTheDocument());
    await waitFor(() => expect(screen.getByText('signed in')).toBeInTheDocument());
  });
});
