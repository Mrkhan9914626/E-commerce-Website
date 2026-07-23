import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useCart } from '../hooks/useCart';
import * as api from '../services/api';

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

const Checkout = () => {
  const navigate = useNavigate();
  const { items, totalPkr } = useCart();
  const [formData, setFormData] = useState<FormData>({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    delivery_address: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setSubmitError(null);

    try {
      const result = await api.placeOrder(formData);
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

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 text-center">
        <h1 className="mb-4 font-display text-3xl font-bold text-charcoal-800">Checkout</h1>
        <p className="mb-4 text-charcoal-500">Your cart is empty.</p>
        <Link to="/products" className="btn-primary">Browse Products</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link to="/cart" className="text-sm text-charcoal-500 hover:text-gold-600">← Back to Cart</Link>
        <h1 className="mt-2 font-display text-3xl font-bold text-charcoal-800">Checkout</h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Customer Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-2">
          <div className="rounded-xl border border-cream-200 bg-white p-6">
            <h2 className="mb-6 font-display text-lg font-semibold text-charcoal-800">
              Customer Details
            </h2>

            {submitError && (
              <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {submitError}
              </div>
            )}

            <div className="space-y-4">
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
                <label className="mb-1.5 block text-sm font-medium text-charcoal-700">
                  Delivery Address
                </label>
                <textarea
                  className={`input-field min-h-[100px] ${errors.delivery_address ? 'border-red-400' : ''}`}
                  placeholder="House #, Street, Area, City, Province"
                  value={formData.delivery_address}
                  onChange={(e) => handleChange('delivery_address', e.target.value)}
                />
                {errors.delivery_address && (
                  <p className="mt-1 text-sm text-red-500">{errors.delivery_address}</p>
                )}
              </div>
            </div>
          </div>
        </form>

        {/* Order Summary */}
        <div>
          <div className="rounded-xl border border-cream-200 bg-white p-6">
            <h2 className="mb-4 font-display text-lg font-semibold text-charcoal-800">
              Order Summary
            </h2>

            <div className="mb-4 space-y-3">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-charcoal-600">
                    {item.product_name} ({item.size_ml}ml) × {item.quantity}
                  </span>
                  <span className="font-medium text-charcoal-800">
                    Rs. {item.subtotal_pkr.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-cream-200 pt-4">
              <div className="mb-2 flex justify-between text-sm text-charcoal-600">
                <span>Delivery</span>
                <span className="text-green-600">Free</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-charcoal-800">
                <span>Total</span>
                <span>Rs. {totalPkr.toLocaleString()}</span>
              </div>
            </div>

            <p className="mb-4 mt-4 text-xs text-charcoal-400">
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
