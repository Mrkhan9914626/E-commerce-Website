import { useEffect } from 'react';
import { useLocation, Link, Navigate } from 'react-router-dom';
import Button from '../components/ui/Button';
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
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      {/* Success Header */}
      <div className="mb-8 text-center">
        <div className="mb-4 text-6xl">✅</div>
        <h1 className="mb-2 font-display text-3xl font-bold text-charcoal-800">
          Order Confirmed!
        </h1>
        <p className="text-charcoal-500">
          Thank you for your order. We'll process it shortly.
        </p>
      </div>

      {/* Order Details Card */}
      <div className="mb-8 rounded-xl border border-cream-200 bg-white p-6">
        <div className="mb-6 flex items-center justify-between border-b border-cream-200 pb-4">
          <div>
            <p className="text-sm text-charcoal-500">Order ID</p>
            <p className="font-mono text-lg font-bold text-gold-600">{order.order_id}</p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        {/* Line Items */}
        <div className="mb-6">
          <h3 className="mb-3 text-sm font-semibold text-charcoal-600">Items Ordered</h3>
          <div className="space-y-3">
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

        {/* Total */}
        <div className="border-t border-cream-200 pt-4">
          <div className="flex justify-between text-lg font-bold text-charcoal-800">
            <span>Total</span>
            <span>Rs. {order.total_pkr.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Important Note */}
      <div className="mb-8 rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
        <strong>📝 Important:</strong> Please save your Order ID (<strong>{order.order_id}</strong>)
        to check your order status later. We'll contact you via the provided phone/email for
        delivery confirmation.
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link to="/" className="btn-primary text-center">Back to Home</Link>
        <Link to="/order-lookup" className="btn-secondary text-center">Track Order</Link>
      </div>
    </div>
  );
};

export default OrderConfirmation;
