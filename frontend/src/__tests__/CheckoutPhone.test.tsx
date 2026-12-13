import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Checkout from '../routes/Checkout';

vi.mock('../hooks/useCart', () => ({
  useCart: () => ({ items: [], totalPkr: 0, updateQuantity: vi.fn(), clearCart: vi.fn() }),
}));

describe('checkout phone validation', () => {
  afterEach(() => { vi.unstubAllGlobals(); sessionStorage.clear(); });

  it('accepts a complete Pakistani international mobile number', async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true, status: 201,
      json: async () => ({ order_id: 'ANP-12345678', tracking_token: 'token' }),
    }));
    vi.stubGlobal('fetch', fetchMock);
    render(
      <MemoryRouter initialEntries={[{
        pathname: '/checkout',
        state: { directItems: [{ product_id: 'p', size_variant_id: 'v', product_name: 'Oud', size_ml: 30, unit_price_pkr: 1000, quantity: 1 }] },
      }]}>
        <Routes><Route path="/checkout" element={<Checkout />} /><Route path="/order-confirmation/:orderId" element={<div>placed</div>} /></Routes>
      </MemoryRouter>,
    );
    fireEvent.change(screen.getByLabelText('Full Name'), { target: { value: 'Ali Raza' } });
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ali@example.com' } });
    fireEvent.change(screen.getByLabelText('Phone Number'), { target: { value: '+92300123456' } });
    fireEvent.change(screen.getByLabelText('Delivery Address'), { target: { value: '42 Model Town, Lahore' } });
    fireEvent.click(screen.getByRole('button', { name: 'Place Order' }));
    expect(fetchMock).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText('Phone Number'), { target: { value: '+923001234567' } });
    fireEvent.click(screen.getByRole('button', { name: 'Place Order' }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith('/api/orders', expect.anything()));
    expect(fetchMock).toHaveBeenCalledWith('/api/orders', expect.objectContaining({
      body: expect.stringContaining('"expected_total_pkr":1000'),
      headers: expect.objectContaining({ 'Idempotency-Key': expect.any(String) }),
    }));
  });

  it('reuses the same checkout key after a lost response and page reload', async () => {
    const fetchMock = vi.fn(async (_url: string, _config?: RequestInit) => { throw new Error('connection lost'); });
    vi.stubGlobal('fetch', fetchMock);
    const showCheckout = () => render(
      <MemoryRouter initialEntries={[{
        pathname: '/checkout',
        state: { directItems: [{ product_id: 'p', size_variant_id: 'v', product_name: 'Oud', size_ml: 30, unit_price_pkr: 1000, quantity: 1 }] },
      }]}>
        <Routes><Route path="/checkout" element={<Checkout />} /></Routes>
      </MemoryRouter>,
    );
    const submit = () => {
      fireEvent.change(screen.getByLabelText('Full Name'), { target: { value: 'Ali Raza' } });
      fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ali@example.com' } });
      fireEvent.change(screen.getByLabelText('Phone Number'), { target: { value: '+923001234567' } });
      fireEvent.change(screen.getByLabelText('Delivery Address'), { target: { value: '42 Model Town, Lahore' } });
      fireEvent.click(screen.getByRole('button', { name: 'Place Order' }));
    };
    const first = showCheckout();
    submit();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const firstKey = (fetchMock.mock.calls[0][1]?.headers as Record<string, string>)['Idempotency-Key'];
    first.unmount();
    showCheckout();
    submit();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    const secondKey = (fetchMock.mock.calls[1][1]?.headers as Record<string, string>)['Idempotency-Key'];
    expect(secondKey).toBe(firstKey);
  });
});
