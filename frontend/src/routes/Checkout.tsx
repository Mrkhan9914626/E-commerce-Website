import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useCart } from '../hooks/useCart';
import * as api from '../services/api';
import type { DirectItem } from '../services/api';

interface FormData {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_address: string;
}

interface FormErrors {
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  delivery_address?: string;
}

type CheckoutItem = {
  id: string;
  product_id: string;
  size_variant_id: string;
  product_name: string;
  size_ml: number;
  unit_price_pkr: number;
  quantity: number;
  subtotal_pkr: number;
};

const Checkout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { items, totalPkr, updateQuantity } = useCart();

  const directItems = (location.state as { directItems?: DirectItem[] } | null)?.directItems;

  // Build local checkout items either from direct buy or cart
  const [checkoutItems, setCheckoutItems] = useState<CheckoutItem[]>(() => {
    if (directItems && directItems.length > 0) {
      return directItems.map((item) => ({
        id: crypto.randomUUID(),
        product_id: item.product_id,
        size_variant_id: item.size_variant_id,
        product_name: item.product_name,
        size_ml: item.size_ml,
        unit_price_pkr: item.unit_price_pkr,
        quantity: item.quantity,
        subtotal_pkr: item.unit_price_pkr * item.quantity,
      }));
    }
    return [];
  });

  const isDirectBuy = !!(directItems && directItems.length > 0);

  // For cart-based checkout, use the cart context
  const displayItems = isDirectBuy ? checkoutItems : items;
  const displayTotal = isDirectBuy
    ? checkoutItems.reduce((sum, item) => sum + item.subtotal_pkr, 0)
    : totalPkr;

  const [formData, setFormData] = useState<FormData>({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    delivery_address: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [updatingItem, setUpdatingItem] = useState<string | null>(null);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.customer_name.trim()) {
      newErrors.customer_name = 'Name is required';
    }

    if (!formData.customer_email.trim()) {
      newErrors.customer_email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.customer_email)) {
      newErrors.customer_email = 'Invalid email format';
    }

    if (!formData.customer_phone.trim()) {
      newErrors.customer_phone = 'Phone number is required';
    } else if (!/^(\+92|03)\d{9}$/.test(formData.customer_phone.replace(/\s/g, ''))) {
      newErrors.customer_phone = 'Enter a valid Pakistan phone number (+92xxxxxxxxx or 03xxxxxxxxx)';
    }

    if (!formData.delivery_address.trim()) {
      newErrors.delivery_address = 'Delivery address is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  };

  const handleQuantityChange = async (itemId: string, newQty: number) => {
    if (isDirectBuy) {
      // Direct buy: allow zero so customers can skip unwanted variants
      if (newQty < 0) return;
      setUpdatingItem(itemId);
      setCheckoutItems((prev) =>
        prev.map((item) =>
          item.id === itemId
            ? {
                ...item,
                quantity: newQty,
                subtotal_pkr: item.unit_price_pkr * newQty,
              }
            : item,
        ),
      );
      setUpdatingItem(null);
    } else {
      if (newQty < 1) return;
      // Use cart context for cart-based checkout
      setUpdatingItem(itemId);
      try {
        await updateQuantity(itemId, newQty);
      } catch {
        // Error is handled by context
      } finally {
        setUpdatingItem(null);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setSubmitError(null);

    try {
      const orderPayload: api.PlaceOrderRequest = {
        customer_name: formData.customer_name,
        customer_email: formData.customer_email,
        customer_phone: formData.customer_phone,
        delivery_address: formData.delivery_address,
      };

      if (isDirectBuy) {
        orderPayload.direct_items = checkoutItems
          .filter((item) => item.quantity > 0)
          .map((item) => ({
          product_id: item.product_id,
          size_variant_id: item.size_variant_id,
          product_name: item.product_name,
          size_ml: item.size_ml,
          unit_price_pkr: item.unit_price_pkr,
          quantity: item.quantity,
        }));
      }

      const result = await api.placeOrder(orderPayload);
      navigate('/order-confirmation', { state: { order: result } });
    } catch (err) {
      if (err instanceof api.ApiError) {
        setSubmitError(err.message);
      } else {
        setSubmitError('Failed to place order. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (displayItems.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-center">
        <h1 className="mb-4 font-display text-display-2 font-semibold text-cream">Checkout</h1>
        <p className="mb-6 text-muted font-body">Your cart is empty.</p>
        <Link to="/products" className="btn-primary py-3 px-8 text-sm">Browse Products</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10">
        {!isDirectBuy && (
          <Link to="/cart" className="text-xs font-body font-medium uppercase tracking-wider text-muted hover:text-gold transition-colors">← Back to Cart</Link>
        )}
        <h1 className="mt-3 font-display text-display-2 font-semibold text-cream">Checkout</h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Customer Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-2">
          <div className="border border-gold-soft/20 bg-ink-raised p-6 sm:p-8" style={{ borderRadius: '3px' }}>
            <h2 className="mb-6 font-display text-lg font-semibold tracking-display text-cream">
              Customer Details
            </h2>

            {submitError && (
              <div className="mb-4 border border-red-800 bg-red-900/20 p-3 text-sm text-red-300" style={{ borderRadius: '2px' }}>
                {submitError}
              </div>
            )}

            <div className="space-y-5">
              <Input
                label="Full Name"
                placeholder="Muhammad Ali"
                value={formData.customer_name}
                onChange={(e) => handleChange('customer_name', e.target.value)}
                error={errors.customer_name}
              />
              <Input
                label="Email"
                type="email"
                placeholder="ali@example.com"
                value={formData.customer_email}
                onChange={(e) => handleChange('customer_email', e.target.value)}
                error={errors.customer_email}
              />
              <Input
                label="Phone Number"
                type="tel"
                placeholder="+92 300 1234567"
                value={formData.customer_phone}
                onChange={(e) => handleChange('customer_phone', e.target.value)}
                error={errors.customer_phone}
              />
              <div>
                <label className="mb-1.5 block text-sm font-body font-medium text-cream">
                  Delivery Address
                </label>
                <textarea
                  className={`input-field min-h-[100px] ${errors.delivery_address ? 'border-red-500' : ''}`}
                  placeholder="House #, Street, Area, City, Province"
                  value={formData.delivery_address}
                  onChange={(e) => handleChange('delivery_address', e.target.value)}
                />
                {errors.delivery_address && (
                  <p className="mt-1 text-sm text-red-400">{errors.delivery_address}</p>
                )}
              </div>
            </div>
          </div>
        </form>

        {/* Order Summary */}
        <div>
          <div className="border border-gold-soft/20 bg-ink-raised p-6" style={{ borderRadius: '3px' }}>
            <h2 className="mb-5 font-display text-lg font-semibold tracking-display text-cream">
              Order Summary
            </h2>

            <div className="mb-5 space-y-4 font-body text-sm">
              {displayItems.map((item) => (
                <div key={item.id}>
                  <div className="flex items-start justify-between">
                    <span className="text-muted max-w-[55%] truncate leading-relaxed">
                      {item.product_name} ({item.size_ml}ml)
                    </span>
                    <span className="text-cream font-medium">
                      Rs. {item.subtotal_pkr.toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <button
                      onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                      disabled={updatingItem === item.id || (isDirectBuy ? item.quantity <= 0 : item.quantity <= 1)}
                      className="flex h-7 w-7 items-center justify-center border border-gold-soft/30 text-muted transition-colors hover:border-gold-soft hover:text-gold disabled:opacity-30"
                      style={{ borderRadius: '2px' }}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span className="flex h-7 min-w-[1.5rem] items-center justify-center text-sm font-body text-cream">
                      {updatingItem === item.id ? (
                        <span className="inline-block h-3 w-3 animate-spin rounded-full border border-gold border-r-transparent" />
                      ) : (
                        item.quantity
                      )}
                    </span>
                    <button
                      onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                      disabled={updatingItem === item.id}
                      className="flex h-7 w-7 items-center justify-center border border-gold-soft/30 text-muted transition-colors hover:border-gold-soft hover:text-gold"
                      style={{ borderRadius: '2px' }}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-gold-soft/20 pt-4">
              <div className="mb-2 flex justify-between text-sm text-muted">
                <span>Delivery</span>
                <span className="text-gold">Free</span>
              </div>
              <div className="flex justify-between text-lg font-display font-semibold text-cream">
                <span>Total</span>
                <span>Rs. {displayTotal.toLocaleString()}</span>
              </div>
            </div>

            <p className="mb-5 mt-4 text-xs text-muted">
              Payment: Cash on Delivery (COD)
            </p>

            <Button
              onClick={handleSubmit}
              loading={submitting}
              disabled={submitting}
              className="w-full"
              size="lg"
            >
              Place Order
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
