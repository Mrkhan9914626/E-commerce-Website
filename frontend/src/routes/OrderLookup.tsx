import { useState } from 'react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorMessage from '../components/ui/ErrorMessage';
import OrderStatusBadge from '../components/order/OrderStatusBadge';
import * as api from '../services/api';
import type { OrderDetail } from '../services/api';

const OrderLookup = () => {
  const [orderId, setOrderId] = useState('');
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId.trim()) return;

    setLoading(true);
    setError(null);
    setOrder(null);
    setSearched(true);

    try {
      const result = await api.lookupOrder(orderId.trim());
      setOrder(result);
    } catch (err) {
      if (err instanceof api.ApiError) {
        if (err.status === 404) {
          setError('Order not found. Please check your Order ID and try again.');
        } else {
          setError(err.message);
        }
      } else {
        setError('Failed to look up order. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <h1 className="mb-2 font-display text-3xl font-bold text-charcoal-800">Track Your Order</h1>
        <p className="text-charcoal-500">
          Enter your Order ID (e.g., ANP-7X3K2F9R) to check your order status.
        </p>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="mb-8">
        <div className="flex gap-3">
          <Input
            placeholder="Enter Order ID"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value.toUpperCase())}
            className="text-center font-mono text-lg"
          />
          <Button type="submit" disabled={loading || !orderId.trim()} loading={loading}>
            Search
          </Button>
        </div>
      </form>

      {/* Loading */}
      {loading && <LoadingSpinner />}

      {/* Error */}
      {error && !loading && (
        <ErrorMessage message={error} />
      )}

      {/* Order Details */}
      {order && !loading && (
        <div className="rounded-xl border border-cream-200 bg-white p-6">
          <div className="mb-6 flex items-center justify-between border-b border-cream-200 pb-4">
            <div>
              <p className="text-sm text-charcoal-500">Order ID</p>
              <p className="font-mono text-lg font-bold text-gold-600">{order.order_id}</p>
            </div>
            <OrderStatusBadge status={order.status} />
          </div>

          <div className="mb-6 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-charcoal-400">Customer</p>
              <p className="text-sm font-medium text-charcoal-700">{order.customer_name}</p>
            </div>
            <div>
              <p className="text-xs text-charcoal-400">Email</p>
              <p className="text-sm text-charcoal-700">{order.customer_email}</p>
            </div>
            <div>
              <p className="text-xs text-charcoal-400">Phone</p>
              <p className="text-sm text-charcoal-700">{order.customer_phone}</p>
            </div>
            <div>
              <p className="text-xs text-charcoal-400">Delivery Address</p>
              <p className="text-sm text-charcoal-700">{order.delivery_address}</p>
            </div>
            <div>
              <p className="text-xs text-charcoal-400">Order Date</p>
              <p className="text-sm text-charcoal-700">
                {new Date(order.created_at).toLocaleDateString('en-PK', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
          </div>

          {/* Line Items */}
          <div className="mb-6">
            <h3 className="mb-3 text-sm font-semibold text-charcoal-600">Items</h3>
            <div className="space-y-2">
              {order.line_items.map((item, index) => (
                <div key={index} className="flex justify-between text-sm">
                  <span className="text-charcoal-700">
                    {item.product_name} ({item.size_ml}ml) × {item.quantity}
                  </span>
                  <span className="font-medium text-charcoal-800">
                    Rs. {item.subtotal_pkr.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-cream-200 pt-4">
            <div className="flex justify-between text-lg font-bold text-charcoal-800">
              <span>Total</span>
              <span>Rs. {order.total_pkr.toLocaleString()}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderLookup;
