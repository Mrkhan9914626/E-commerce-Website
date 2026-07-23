import { useState } from 'react';
import type { CartItemResponse } from '../../services/api';

interface CartItemProps {
  item: CartItemResponse;
  onUpdateQuantity: (itemId: string, quantity: number) => Promise<void>;
  onRemove: (itemId: string) => Promise<void>;
}

const CartItem = ({ item, onUpdateQuantity, onRemove }: CartItemProps) => {
  const [removing, setRemoving] = useState(false);
  const [updating, setUpdating] = useState(false);

  const handleQuantityChange = async (newQty: number) => {
    if (newQty < 1) return;
    setUpdating(true);
    await onUpdateQuantity(item.id, newQty);
    setUpdating(false);
  };

  const handleRemove = async () => {
    setRemoving(true);
    await onRemove(item.id);
  };

  return (
    <div className="flex items-center gap-4 border-b border-gold-soft/20 py-4 last:border-b-0">
      {/* Product Info */}
      <div className="flex-1">
        <h3 className="font-body font-medium text-cream">{item.product_name}</h3>
        <p className="text-sm text-muted">{item.size_ml}ml</p>
        <p className="text-sm font-display font-semibold text-gold">
          Rs. {item.unit_price_pkr.toLocaleString()} each
        </p>
      </div>

      {/* Quantity Controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => handleQuantityChange(item.quantity - 1)}
          disabled={updating || item.quantity <= 1}
          className="flex h-8 w-8 items-center justify-center border border-gold-soft/30 text-muted transition-colors hover:border-gold-soft hover:text-gold disabled:opacity-30"
          style={{ borderRadius: '2px' }}
          aria-label="Decrease quantity"
        >
          −
        </button>
        <span className="flex h-8 w-10 items-center justify-center text-sm font-body text-cream">
          {item.quantity}
        </span>
        <button
          onClick={() => handleQuantityChange(item.quantity + 1)}
          disabled={updating}
          className="flex h-8 w-8 items-center justify-center border border-gold-soft/30 text-muted transition-colors hover:border-gold-soft hover:text-gold"
          style={{ borderRadius: '2px' }}
          aria-label="Increase quantity"
        >
          +
        </button>
      </div>

      {/* Subtotal */}
      <div className="w-24 text-right">
        <p className="text-sm font-display font-semibold text-cream">
          Rs. {item.subtotal_pkr.toLocaleString()}
        </p>
      </div>

      {/* Remove */}
      <button
        onClick={handleRemove}
        disabled={removing}
        className="flex h-9 w-9 items-center justify-center text-muted transition-colors hover:bg-red-900/30 hover:text-red-400"
        style={{ borderRadius: '2px' }}
        aria-label="Remove item"
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
    </div>
  );
};

export default CartItem;
