import { useState, useEffect, useCallback } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';

import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorMessage from '../../components/ui/ErrorMessage';
import EmptyState from '../../components/ui/EmptyState';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import OrderStatusBadge from '../../components/order/OrderStatusBadge';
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

const PAGE_SIZE = 100;

const OrderManagement = () => {
    const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<OrderDetail | null>(null);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{ id: string; name: string } | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.adminGetOrders(0, PAGE_SIZE);
      setOrders(data);
      setHasMore(data.length === PAGE_SIZE);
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

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const next = await api.adminGetOrders(orders.length, PAGE_SIZE);
      setOrders((current) => [...current, ...next]);
      setHasMore(next.length === PAGE_SIZE);
    } catch (err) {
      setError(err instanceof api.ApiError ? err.message : 'Failed to load orders');
    } finally {
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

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

  const deleteOrder = async (orderId: string, _customerName: string) => {
    setDeleting(orderId);
    try {
      await api.adminDeleteOrder(orderId);
      setOrders((prev) => prev.filter((o) => o.order_id !== orderId));
      if (selectedOrder?.order_id === orderId) {
        setSelectedOrder(null);
      }
    } catch (err) {
      if (err instanceof api.ApiError) {
        alert(err.message);
      } else {
        alert('Failed to archive order');
      }
    } finally {
      setDeleting(null);
    }
  };


  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="font-display text-display-3 font-semibold text-cream">Order Management</h1>
        <p className="text-sm text-muted font-body mt-1">View and update customer orders</p>
      </div>

      {/* Order Detail Panel */}
      {selectedOrder && (
        <div className="mb-8 border border-gold-soft/20 bg-ink-raised p-6" style={{ borderRadius: '3px' }}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold tracking-display text-cream">
              Order <span className="font-mono text-gold">{selectedOrder.order_id}</span>
            </h2>
            <button
              onClick={() => setSelectedOrder(null)}
              className="text-muted hover:text-cream transition-colors text-sm"
            >
              ✕
            </button>
          </div>

          <div className="mb-4 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted uppercase tracking-wider font-body font-medium mb-1">Customer</p>
              <p className="text-sm text-cream font-body">{selectedOrder.customer_name}</p>
            </div>
            <div>
              <p className="text-xs text-muted uppercase tracking-wider font-body font-medium mb-1">Status</p>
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
                      className="bg-ink-raised text-cream"
                    >
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <p className="text-xs text-muted uppercase tracking-wider font-body font-medium mb-1">Email</p>
              <p className="text-sm text-cream font-body">{selectedOrder.customer_email}</p>
            </div>
            <div>
              <p className="text-xs text-muted uppercase tracking-wider font-body font-medium mb-1">Phone</p>
              <p className="text-sm text-cream font-body">{selectedOrder.customer_phone}</p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs text-muted uppercase tracking-wider font-body font-medium mb-1">Delivery Address</p>
              <p className="text-sm text-cream font-body">{selectedOrder.delivery_address}</p>
            </div>
          </div>

          <div className="mb-4">
            <h3 className="mb-2 text-xs font-body font-medium uppercase tracking-wider text-muted">Items</h3>
            <div className="space-y-1">
              {selectedOrder.line_items.map((item, index) => (
                <div key={index} className="flex justify-between text-sm font-body">
                  <span className="text-cream">
                    {item.product_name} ({item.size_ml}ml) × {item.quantity}
                  </span>
                  <span className="font-medium text-cream">Rs. {item.subtotal_pkr.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-between border-t border-gold-soft/20 pt-4 text-lg font-display font-semibold text-cream">
            <span>Total</span>
            <span>Rs. {selectedOrder.total_pkr.toLocaleString()}</span>
          </div>

          <div className="mt-6 flex justify-end border-t border-gold-soft/20 pt-4">
            <button
              onClick={() => setConfirmDelete({ id: selectedOrder.order_id, name: selectedOrder.customer_name })}
              disabled={deleting === selectedOrder.order_id || !['Cancelled', 'Delivered'].includes(selectedOrder.status)}
              className="rounded-sm border border-red-800/50 bg-red-900/10 px-4 py-2 text-xs font-body font-medium uppercase tracking-wider text-red-400 transition-colors hover:bg-red-900/20 hover:text-red-300 disabled:opacity-40"
            >
              Archive Order
            </button>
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
          icon="◇"
          title="No orders yet"
          description="Customer orders will appear here once they start placing them."
        />
      ) : (
        <div className="overflow-x-auto border border-gold-soft/20 bg-ink-raised" style={{ borderRadius: '3px' }}>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gold-soft/20 bg-ink-raised">
              <tr>
                <th className="px-4 py-3 font-body font-medium text-muted uppercase tracking-wider text-xs">Order ID</th>
                <th className="px-4 py-3 font-body font-medium text-muted uppercase tracking-wider text-xs">Customer</th>
                <th className="px-4 py-3 font-body font-medium text-muted uppercase tracking-wider text-xs">Status</th>
                <th className="px-4 py-3 font-body font-medium text-muted uppercase tracking-wider text-xs">Total</th>
                <th className="px-4 py-3 font-body font-medium text-muted uppercase tracking-wider text-xs">Date</th>
                <th className="px-4 py-3 font-body font-medium text-muted uppercase tracking-wider text-xs">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.order_id} className="border-b border-gold-soft/10">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-gold tracking-wider">
                    {order.order_id}
                  </td>
                  <td className="px-4 py-3 text-cream font-body text-sm">{order.customer_name}</td>
                  <td className="px-4 py-3">
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className="px-4 py-3 font-body font-medium text-cream">
                    Rs. {order.total_pkr.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-muted text-sm">
                    {new Date(order.created_at).toLocaleDateString('en-PK')}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => viewOrder(order.order_id)}
                      className="text-xs font-body font-medium uppercase tracking-wider text-gold hover:text-gold-300 transition-colors"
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

      {hasMore && !loading && <button onClick={loadMore} disabled={loadingMore} className="btn-secondary mt-6 px-6 py-3">Load more orders</button>}

      {/* Delete confirmation dialog */}
      <ConfirmDialog
        open={!!confirmDelete}
        title="Archive Order"
        message={`Archive the order for ${confirmDelete?.name}? It will be hidden from this list, but kept in your records.`}
        confirmLabel="Yes, Archive Order"
        cancelLabel="Cancel"
        variant="danger"
        loading={!!deleting}
        onConfirm={() => {
          if (confirmDelete) {
            deleteOrder(confirmDelete.id, confirmDelete.name);
            setConfirmDelete(null);
          }
        }}
        onCancel={() => setConfirmDelete(null)}
      />
    </AdminLayout>
  );
};

export default OrderManagement;
