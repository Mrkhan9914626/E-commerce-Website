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
    <div className="flex items-center gap-4 border-b border-cream-200 py-4 last:border-b-0">
      {/* Product Info */}
      <div className="flex-1">
        <h3 className="font-medium text-charcoal-800">{item.product_name}</h3>
        <p className="text-sm text-charcoal-500">{item.size_ml}ml</p>
        <p className="text-sm font-semibold text-gold-600">
          Rs. {item.unit_price_pkr.toLocaleString()} each
        </p>
      </div>

      {/* Quantity Controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => handleQuantityChange(item.quantity - 1)}
          disabled={updating || item.quantity <= 1}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-cream-300 text-charcoal-600 transition-colors hover:bg-cream-100 disabled:opacity-30"
          aria-label="Decrease quantity"
        >
          −
        </button>
        <span className="flex h-8 w-10 items-center justify-center text-sm font-medium">
          {item.quantity}
        </span>
        <button
          onClick={() => handleQuantityChange(item.quantity + 1)}
          disabled={updating}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-cream-300 text-charcoal-600 transition-colors hover:bg-cream-100"
          aria-label="Increase quantity"
        >
          +
        </button>
      </div>

      {/* Subtotal */}
      <div className="w-24 text-right">
        <p className="text-sm font-semibold text-charcoal-800">
          Rs. {item.subtotal_pkr.toLocaleString()}
        </p>
      </div>

      {/* Remove */}
      <button
        onClick={handleRemove}
        disabled={removing}
        className="flex h-9 w-9 items-center justify-center rounded-full text-charcoal-400 transition-colors hover:bg-red-50 hover:text-red-500"
        aria-label="Remove item"
      >
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
    </div>
  );
};

export default CartItem;
