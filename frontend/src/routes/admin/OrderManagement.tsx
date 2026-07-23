import { useState, useEffect, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import AdminLayout from '../../components/layout/AdminLayout';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorMessage from '../../components/ui/ErrorMessage';
import EmptyState from '../../components/ui/EmptyState';
import OrderStatusBadge from '../../components/order/OrderStatusBadge';
import { useAdmin } from '../../hooks/useAdmin';
import * as api from '../../services/api';
import type { OrderSummary, OrderDetail } from '../../services/api';

const ORDER_STATUSES = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

const VALID_TRANSITIONS: Record<string, string[]> = {
  Placed: ['Confirmed', 'Cancelled'],
  Confirmed: ['Shipped', 'Cancelled'],
  Shipped: ['Delivered', 'Cancelled'],
  Delivered: [],
  Cancelled: [],
};

const OrderManagement = () => {
  const { isAuthenticated, loading: authLoading } = useAdmin();
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<OrderDetail | null>(null);
  const [updating, setUpdating] = useState(false);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.adminGetOrders();
      setOrders(data);
    } catch (err) {
      if (err instanceof api.ApiError) {
        setError(err.message);
      } else {
        setError('Failed to load orders');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchOrders();
    }
  }, [isAuthenticated, fetchOrders]);

  const viewOrder = async (orderId: string) => {
    try {
      const detail = await api.adminGetOrder(orderId);
      setSelectedOrder(detail);
    } catch (err) {
      if (err instanceof api.ApiError) {
        alert(err.message);
      }
    }
  };

  const updateStatus = async (orderId: string, newStatus: string) => {
    setUpdating(true);
    try {
      const updated = await api.adminUpdateOrderStatus(orderId, { status: newStatus });
      setOrders((prev) =>
        prev.map((o) => (o.order_id === updated.order_id ? { ...o, status: updated.status } : o))
      );
      if (selectedOrder?.order_id === updated.order_id) {
        setSelectedOrder(updated);
      }
    } catch (err) {
      if (err instanceof api.ApiError) {
        alert(err.message);
      } else {
        alert('Failed to update order status');
      }
    } finally {
      setUpdating(false);
    }
  };

  if (authLoading) return <LoadingSpinner className="py-20" />;
  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-charcoal-800">Order Management</h1>
        <p className="text-sm text-charcoal-500">View and update customer orders</p>
      </div>

      {/* Order Detail Panel */}
      {selectedOrder && (
        <div className="mb-8 rounded-xl border border-cream-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-charcoal-800">
              Order {selectedOrder.order_id}
            </h2>
            <button
              onClick={() => setSelectedOrder(null)}
              className="text-charcoal-400 hover:text-charcoal-600"
            >
              ✕
            </button>
          </div>

          <div className="mb-4 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-charcoal-400">Customer</p>
              <p className="text-sm text-charcoal-700">{selectedOrder.customer_name}</p>
            </div>
            <div>
              <p className="text-xs text-charcoal-400">Status</p>
              <div className="flex items-center gap-2">
                <OrderStatusBadge status={selectedOrder.status} />
                <select
                  className="input-field w-auto text-sm"
                  value={selectedOrder.status}
                  onChange={(e) => updateStatus(selectedOrder.order_id, e.target.value)}
                  disabled={updating}
                >
                  {ORDER_STATUSES.map((status) => (
                    <option
                      key={status}
                      value={status}
                      disabled={
                        !VALID_TRANSITIONS[selectedOrder.status]?.includes(status) &&
                        status !== selectedOrder.status
                      }
                    >
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <p className="text-xs text-charcoal-400">Email</p>
              <p className="text-sm text-charcoal-700">{selectedOrder.customer_email}</p>
            </div>
            <div>
              <p className="text-xs text-charcoal-400">Phone</p>
              <p className="text-sm text-charcoal-700">{selectedOrder.customer_phone}</p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs text-charcoal-400">Delivery Address</p>
              <p className="text-sm text-charcoal-700">{selectedOrder.delivery_address}</p>
            </div>
          </div>

          <div className="mb-4">
            <h3 className="mb-2 text-sm font-semibold text-charcoal-600">Items</h3>
            <div className="space-y-1">
              {selectedOrder.line_items.map((item, index) => (
                <div key={index} className="flex justify-between text-sm">
                  <span className="text-charcoal-700">
                    {item.product_name} ({item.size_ml}ml) × {item.quantity}
                  </span>
                  <span className="font-medium">Rs. {item.subtotal_pkr.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-between border-t border-cream-200 pt-4 text-lg font-bold">
            <span>Total</span>
            <span>Rs. {selectedOrder.total_pkr.toLocaleString()}</span>
          </div>
        </div>
      )}

      {/* Orders Table */}
      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchOrders} />
      ) : orders.length === 0 ? (
        <EmptyState
          icon="📦"
          title="No orders yet"
          description="Customer orders will appear here once they start placing them."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-cream-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-cream-200 bg-cream-50">
              <tr>
                <th className="px-4 py-3 font-medium text-charcoal-600">Order ID</th>
                <th className="px-4 py-3 font-medium text-charcoal-600">Customer</th>
                <th className="px-4 py-3 font-medium text-charcoal-600">Status</th>
                <th className="px-4 py-3 font-medium text-charcoal-600">Total</th>
                <th className="px-4 py-3 font-medium text-charcoal-600">Date</th>
                <th className="px-4 py-3 font-medium text-charcoal-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.order_id} className="border-b border-cream-100">
                  <td className="px-4 py-3 font-mono text-xs font-medium text-gold-600">
                    {order.order_id}
                  </td>
                  <td className="px-4 py-3 text-charcoal-700">{order.customer_name}</td>
                  <td className="px-4 py-3">
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className="px-4 py-3 font-medium text-charcoal-800">
                    Rs. {order.total_pkr.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-charcoal-500">
                    {new Date(order.created_at).toLocaleDateString('en-PK')}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => viewOrder(order.order_id)}
                      className="text-sm text-gold-600 hover:text-gold-700"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
};

export default OrderManagement;
