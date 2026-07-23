import { useEffect } from 'react';
import { useLocation, Link, Navigate } from 'react-router-dom';

import OrderStatusBadge from '../components/order/OrderStatusBadge';
import { useCart } from '../hooks/useCart';
import type { OrderConfirmation as OrderConfirmationType } from '../services/api';

const OrderConfirmation = () => {
  const location = useLocation();
  const { clearCart } = useCart();
  const order = (location.state as { order?: OrderConfirmationType })?.order;

  // Clear cart on mount if we have an order
  useEffect(() => {
    if (order) {
      clearCart();
    }
  }, [order, clearCart]);

  // Guard: no order data — redirect to home
  if (!order) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      {/* Success Header */}
      <div className="mb-10 text-center">
        <div className="mb-5 inline-flex items-center justify-center w-16 h-16 border border-gold-soft/30" style={{ borderRadius: '50%' }}>
          <span className="text-gold text-3xl">◆</span>
        </div>
        <h1 className="mb-2 font-display text-display-2 font-semibold text-cream">
          Order Confirmed
        </h1>
        <p className="text-muted font-body font-light">
          Thank you for your order. We'll process it shortly.
        </p>
      </div>

      {/* Order Details Card */}
      <div className="mb-8 border border-gold-soft/20 bg-ink-raised p-6 sm:p-8" style={{ borderRadius: '3px' }}>
        <div className="mb-6 flex items-center justify-between border-b border-gold-soft/20 pb-5">
          <div>
            <p className="text-xs font-body font-medium uppercase tracking-wider text-muted mb-1">Order ID</p>
            <p className="font-mono text-lg font-semibold text-gold tracking-wider">{order.order_id}</p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        {/* Line Items */}
        <div className="mb-6">
          <h3 className="mb-3 text-xs font-body font-medium uppercase tracking-wider text-muted">Items Ordered</h3>
          <div className="space-y-3">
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
          <span className="text-gold font-medium">◆ Important:</span> Please save your Order ID —{' '}
          <strong className="text-cream font-mono">{order.order_id}</strong> — to check your order status
          later. We'll contact you via the provided phone/email for delivery confirmation.
        </p>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link to="/" className="btn-primary py-3 px-8 text-sm text-center">Back to Home</Link>
        <Link to="/order-lookup" className="btn-secondary py-3 px-8 text-sm text-center">Track Order</Link>
      </div>
    </div>
  );
};

export default OrderConfirmation;
