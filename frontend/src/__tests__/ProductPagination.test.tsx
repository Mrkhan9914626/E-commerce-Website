import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Products from '../routes/Products';

vi.mock('../hooks/useCart', () => ({ useCart: () => ({ addToCart: vi.fn() }) }));

const product = (number: number) => ({
  id: String(number), name: `Perfume ${number}`, image_url: null,
  in_stock: false, is_top_seller: false, min_price_pkr: null,
  default_variant_id: null, variants: [],
});

describe('storefront pagination', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('can load a product beyond the first 100', async () => {
    const fetchMock = vi.fn(async (url: string) => ({
      ok: true, status: 200,
      json: async () => url.includes('offset=100') ? [product(101)] : Array.from({ length: 100 }, (_, i) => product(i + 1)),
    }));
    vi.stubGlobal('fetch', fetchMock);
    render(<MemoryRouter><Products /></MemoryRouter>);
    await waitFor(() => expect(screen.getByText('Perfume 100')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Load more products' }));
    await waitFor(() => expect(screen.getByText('Perfume 101')).toBeInTheDocument());
    expect(fetchMock).toHaveBeenCalledWith('/api/products?limit=100&offset=100', expect.anything());
  });
});
