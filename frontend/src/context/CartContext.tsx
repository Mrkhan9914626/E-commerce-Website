import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import * as api from '../services/api';

interface CartItem {
  id: string;
  product_id: string;
  size_variant_id: string;
  product_name: string;
  size_ml: number;
  unit_price_pkr: number;
  quantity: number;
  subtotal_pkr: number;
  available_variants: api.SizeVariantInfo[];
}

interface CartContextType {
  items: CartItem[];
  totalPkr: number;
  loading: boolean;
  error: string | null;
  fetchCart: () => Promise<void>;
  addToCart: (productId: string, sizeVariantId: string, quantity?: number) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [totalPkr, setTotalPkr] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCart = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.getCart();
      setItems(response.items);
      setTotalPkr(response.total_pkr);
    } catch (err) {
      if (err instanceof api.ApiError) {
        setError(err.message);
      } else {
        setError('Failed to load cart');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const addToCart = useCallback(
    async (productId: string, sizeVariantId: string, quantity = 1) => {
      setError(null);
      try {
        const response = await api.addToCart({
          product_id: productId,
          size_variant_id: sizeVariantId,
          quantity,
        });
        setItems(response.items);
        setTotalPkr(response.total_pkr);
      } catch (err) {
        if (err instanceof api.ApiError) {
          setError(err.message);
        }
        throw err;
      }
    },
    []
  );

  const updateQuantity = useCallback(async (itemId: string, quantity: number) => {
    setError(null);
    try {
      const response = await api.updateCartItemQuantity(itemId, { quantity });
      setItems(response.items);
      setTotalPkr(response.total_pkr);
    } catch (err) {
      if (err instanceof api.ApiError) {
        setError(err.message);
      }
    }
  }, []);

  const removeItem = useCallback(async (itemId: string) => {
    setError(null);
    try {
      const response = await api.removeCartItem(itemId);
      setItems(response.items);
      setTotalPkr(response.total_pkr);
    } catch (err) {
      if (err instanceof api.ApiError) {
        setError(err.message);
      }
    }
  }, []);

  const clearCart = useCallback(async () => {
    try {
      await api.clearCart();
    } catch {
      // Silently clear local state even if API call fails
    }
    setItems([]);
    setTotalPkr(0);
  }, []);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  return (
    <CartContext.Provider
      value={{
        items,
        totalPkr,
        loading,
        error,
        fetchCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCartContext = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCartContext must be used within a CartProvider');
  }
  return context;
};
