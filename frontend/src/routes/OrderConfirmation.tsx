import { useState, useEffect, useCallback } from 'react';
import { useLocation, useParams, Link, Navigate } from 'react-router-dom';

import OrderStatusBadge from '../components/order/OrderStatusBadge';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorMessage from '../components/ui/ErrorMessage';
import { useCart } from '../hooks/useCart';
import * as api from '../services/api';
import type { OrderConfirmation as OrderConfirmationType } from '../services/api';

/**
 * Reachable two ways:
 *   /order-confirmation/:orderId  — canonical, survives a refresh or a share
 *   /order-confirmation           — the redirect straight after checkout,
 *                                   which carries the order in router state
 *
 * Previously it was state-only, so refreshing the page lost the order — and
 * with it the only record the customer had of their order ID.
 */
const OrderConfirmation = () => {
  const location = useLocation();
  const { orderId } = useParams<{ orderId?: string }>();
  const { clearCart } = useCart();
  const passedOrder = (location.state as { order?: OrderConfirmationType })?.order;
  const token = new URLSearchParams(location.search).get('token') ?? passedOrder?.tracking_token;

  const [order, setOrder] = useState<OrderConfirmationType | null>(passedOrder ?? null);
  const [loading, setLoading] = useState(!passedOrder && !!orderId && !!token);
  const [loadError, setLoadError] = useState<string | null>(orderId && !token && !passedOrder ? 'Use the private tracking link from your confirmation email to view this order.' : null);
  const [copied, setCopied] = useState(false);

  const fetchOrder = useCallback(async () => {
    if (!orderId || !token) return;
    setLoading(true);
    setLoadError(null);
    try {
      const detail = await api.lookupOrder(orderId, token);
      setOrder({
        order_id: detail.order_id,
        tracking_token: token,
        status: detail.status,
        total_pkr: detail.total_pkr,
        customer_name: detail.customer_name,
        customer_email: detail.customer_email,
        delivery_address: detail.delivery_address,
        payment_method: 'Cash on Delivery',
        line_items: detail.line_items,
      });
    } catch (err) {
      setLoadError(
        err instanceof api.ApiError ? err.message : 'Could not load this order.',
      );
    } finally {
      setLoading(false);
    }
  }, [orderId, token]);

  useEffect(() => {
    if (!passedOrder && orderId && token) fetchOrder();
  }, [passedOrder, orderId, token, fetchOrder]);

  // Clear the cart once, when arriving fresh from checkout.
  useEffect(() => {
    if (passedOrder) clearCart();
  }, [passedOrder, clearCart]);

  // Copy feedback resets on a timer; clear it if the page unmounts first.
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  if (loading) return <LoadingSpinner className="py-20" />;

  if (loadError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <ErrorMessage message={loadError} onRetry={fetchOrder} />
      </div>
    );
  }

  // No id in the URL and nothing in router state — nothing to show.
  if (!order) {
    return <Navigate to="/" replace />;
  }

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(order.order_id);
      setCopied(true);
    } catch {
      // Clipboard API not available — fallback
      const textArea = document.createElement('textarea');
      textArea.value = order.order_id;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      {/* Success Header */}
      <div className="mb-12 text-center">
        <div className="mb-6 inline-flex items-center justify-center w-20 h-20 border border-gold-soft/30 bg-gradient-to-br from-gold/5 to-transparent" style={{ borderRadius: '50%' }}>
          <svg className="h-8 w-8 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
        </div>
        <h1 className="font-display text-display-2 font-semibold text-cream">
          Thank you, {order.customer_name}
        </h1>
        <p className="mt-3 text-lg font-body font-light text-muted">
          Your order is confirmed. You will receive an email at{' '}
          <span className="text-gold">{order.customer_email}</span> shortly.
        </p>
      </div>

      {/* Order Details Card */}
      <div className="mb-8 border border-gold-soft/20 bg-ink-raised p-6 sm:p-8" style={{ borderRadius: '3px' }}>
        {/* Order ID + Status */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-gold-soft/20 pb-5">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-body font-medium uppercase tracking-wider text-muted mb-1">
              Order ID
            </p>
            <div className="flex items-center gap-3">
              <p className="font-mono text-lg font-semibold text-gold tracking-wider truncate">
                {order.order_id}
              </p>
              <button
                onClick={handleCopyId}
                className="inline-flex shrink-0 items-center gap-1.5 border border-gold-soft/30 px-3 py-1.5 text-xs font-body font-medium text-gold transition-all hover:bg-gold/10 hover:border-gold-soft"
                style={{ borderRadius: '2px' }}
                title="Copy Order ID"
              >
                {copied ? (
                  <>
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                    Copied
                  </>
                ) : (
                  <>
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
                    </svg>
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        {/* Shipping & Payment Info */}
        <div className="mb-6 grid gap-6 sm:grid-cols-2">
          {/* Shipping Address */}
          <div>
            <p className="mb-2 text-xs font-body font-medium uppercase tracking-wider text-muted">
              Shipping Address
            </p>
            <div className="rounded border border-gold-soft/10 bg-ink-dark p-3" style={{ borderRadius: '2px' }}>
              <p className="font-body text-sm text-cream leading-relaxed whitespace-pre-line">
                {order.delivery_address}
              </p>
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <p className="mb-2 text-xs font-body font-medium uppercase tracking-wider text-muted">
              Payment Method
            </p>
            <div className="flex items-center gap-3 rounded border border-gold-soft/10 bg-ink-dark p-3" style={{ borderRadius: '2px' }}>
              <div className="flex h-9 w-9 items-center justify-center border border-gold-soft/20 bg-ink-raised" style={{ borderRadius: '2px' }}>
                <svg className="h-4 w-4 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
                </svg>
              </div>
              <div>
                <p className="font-body text-sm font-medium text-cream">
                  {order.payment_method || 'Cash on Delivery'}
                </p>
                <p className="font-body text-xs text-muted">Pay when you receive</p>
              </div>
            </div>
          </div>
        </div>

        {/* Line Items */}
        <div className="mb-6">
          <h3 className="mb-3 text-xs font-body font-medium uppercase tracking-wider text-muted">
            Items Ordered
          </h3>
          <div className="space-y-3">
            {order.line_items.map((item, index) => (
              <div key={index} className="flex justify-between text-sm font-body">
                <span className="text-cream">
                  {item.product_name} ({item.size_ml}ml) &times; {item.quantity}
                </span>
                <span className="font-medium text-cream">
                  Rs. {item.subtotal_pkr.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Total */}
        <div className="border-t border-gold-soft/20 pt-4">
          <div className="flex justify-between text-lg font-display font-semibold text-cream">
            <span>Total</span>
            <span>Rs. {order.total_pkr.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Important Note */}
      <div className="mb-10 border border-gold-soft/20 bg-ink-raised p-5 text-sm" style={{ borderRadius: '3px' }}>
        <p className="text-muted font-body font-light">
          <span className="text-gold font-medium">&#9670; Important:</span> Please save your Order ID{' '}
          <strong className="text-cream font-mono">{order.order_id}</strong> to check your order status
          later. You can also use the Track Order button below.
        </p>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link to="/" className="btn-primary py-3 px-8 text-sm text-center">
          Back to Home
        </Link>
        <Link to={`/order-lookup?orderId=${encodeURIComponent(order.order_id)}&token=${encodeURIComponent(order.tracking_token)}`} className="btn-secondary py-3 px-8 text-sm text-center">
          Track Order
        </Link>
      </div>
    </div>
  );
};

export default OrderConfirmation;
