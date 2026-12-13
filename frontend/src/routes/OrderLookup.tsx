import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorMessage from '../components/ui/ErrorMessage';
import OrderStatusBadge from '../components/order/OrderStatusBadge';
import * as api from '../services/api';
import type { OrderDetail } from '../services/api';

const OrderLookup = () => {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const [orderId, setOrderId] = useState(params.get('orderId') ?? '');
  const [token, setToken] = useState(params.get('token') ?? '');
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId.trim() || !token.trim()) return;

    setLoading(true);
    setError(null);
    setOrder(null);

    try {
      const result = await api.lookupOrder(orderId.trim(), token.trim());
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
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <p className="mb-1 text-xs font-body font-medium uppercase tracking-wider text-gold-soft">
          Order Support
        </p>
        <h1 className="mb-3 font-display text-display-2 font-semibold text-cream">Track Your Order</h1>
        <p className="text-muted font-body font-light">
          Enter your Order ID and tracking token from your confirmation link.
        </p>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="mb-10">
        <div className="flex gap-3">
          <Input
            placeholder="Enter Order ID"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value.toUpperCase())}
            className="text-center font-mono text-lg tracking-wider"
          />
          <Input
            placeholder="Tracking token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="text-center font-mono"
          />
          <Button type="submit" disabled={loading || !orderId.trim() || !token.trim()} loading={loading} className="shrink-0">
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
        <div className="border border-gold-soft/20 bg-ink-raised p-6 sm:p-8" style={{ borderRadius: '3px' }}>
          <div className="mb-6 flex items-center justify-between border-b border-gold-soft/20 pb-5">
            <div>
              <p className="text-xs font-body font-medium uppercase tracking-wider text-muted mb-1">Order ID</p>
              <p className="font-mono text-lg font-semibold text-gold tracking-wider">{order.order_id}</p>
            </div>
            <OrderStatusBadge status={order.status} />
          </div>

          <div className="mb-6 grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted uppercase tracking-wider font-body font-medium mb-1">Customer</p>
              <p className="text-sm text-cream font-body">{order.customer_name}</p>
            </div>
            <div>
              <p className="text-xs text-muted uppercase tracking-wider font-body font-medium mb-1">Email</p>
              <p className="text-sm text-cream font-body">{order.customer_email}</p>
            </div>
            <div>
              <p className="text-xs text-muted uppercase tracking-wider font-body font-medium mb-1">Phone</p>
              <p className="text-sm text-cream font-body">{order.customer_phone}</p>
            </div>
            <div>
              <p className="text-xs text-muted uppercase tracking-wider font-body font-medium mb-1">Delivery Address</p>
              <p className="text-sm text-cream font-body">{order.delivery_address}</p>
            </div>
            <div>
              <p className="text-xs text-muted uppercase tracking-wider font-body font-medium mb-1">Order Date</p>
              <p className="text-sm text-cream font-body">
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
            <h3 className="mb-3 text-xs font-body font-medium uppercase tracking-wider text-muted">Items</h3>
            <div className="space-y-2">
              {order.line_items.map((item, index) => (
                <div key={index} className="flex justify-between text-sm font-body">
                  <span className="text-cream">
                    {item.product_name} ({item.size_ml}ml) × {item.quantity}
                  </span>
                  <span className="font-medium text-cream">
                    Rs. {item.subtotal_pkr.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-gold-soft/20 pt-4">
            <div className="flex justify-between text-lg font-display font-semibold text-cream">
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
