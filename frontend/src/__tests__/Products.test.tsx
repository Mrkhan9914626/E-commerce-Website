import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { CartProvider } from '../context/CartContext';
import { AdminProvider } from '../context/AdminContext';
import App from '../App';

describe('Product Grid Smoke Test', () => {
  it('renders the app without crashing', () => {
    render(
      <BrowserRouter>
        <CartProvider>
          <AdminProvider>
            <App />
          </AdminProvider>
        </CartProvider>
      </BrowserRouter>,
    );
    // The app should render the brand name (appears in both header and footer)
    expect(screen.getAllByText(/Al-Noor Perfumes/i).length).toBeGreaterThanOrEqual(1);
  });
});
