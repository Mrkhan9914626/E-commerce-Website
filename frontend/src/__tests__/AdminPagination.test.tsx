import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import OrderManagement from '../routes/admin/OrderManagement';
import ProductManagement from '../routes/admin/ProductManagement';

vi.mock('../components/layout/AdminLayout', () => ({ default: ({ children }: { children: React.ReactNode }) => <>{children}</> }));

const response = (data: unknown) => ({ ok: true, status: 200, json: async () => data });

describe('admin list pagination', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('loads orders beyond the first 100', async () => {
    const order = (n: number) => ({ order_id: String(n), customer_name: `Buyer ${n}`, status: 'Placed', total_pkr: 100, created_at: '2026-10-04T00:00:00Z' });
    vi.stubGlobal('fetch', vi.fn(async (url: string) => response(
      url.includes('offset=100') ? [order(101)] : Array.from({ length: 100 }, (_, i) => order(i + 1)),
    )));
    render(<OrderManagement />);
    await waitFor(() => expect(screen.getByText('Buyer 100')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Load more orders' }));
    await waitFor(() => expect(screen.getByText('Buyer 101')).toBeInTheDocument());
  });

  it('loads products beyond the first 200', async () => {
    const product = (n: number) => ({ id: String(n), name: `Oud ${n}`, description: null, image_url: null, is_top_seller: false, is_archived: false, total_stock: 0, variants: [] });
    vi.stubGlobal('fetch', vi.fn(async (url: string) => response(
      url.includes('offset=200') ? [product(201)] : Array.from({ length: 200 }, (_, i) => product(i + 1)),
    )));
    render(<ProductManagement />);
    await waitFor(() => expect(screen.getByText('Oud 200')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Load more products' }));
    await waitFor(() => expect(screen.getByText('Oud 201')).toBeInTheDocument());
  });
});
