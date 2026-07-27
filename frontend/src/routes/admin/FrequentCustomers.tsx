import { useState, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import AdminLayout from '../../components/layout/AdminLayout';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import { useAdmin } from '../../hooks/useAdmin';
import * as api from '../../services/api';
import type { FrequentCustomer } from '../../services/api';

/* ─── Skeleton ─────────────────────────────────────────── */

const TableSkeleton = () => (
  <div className="animate-pulse">
    <div className="mb-3 grid grid-cols-7 gap-4 border-b border-gold-soft/15 pb-3">
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} className="h-3 rounded-sm bg-gold/10" />
      ))}
    </div>
    {Array.from({ length: 5 }).map((_, row) => (
      <div key={row} className="grid grid-cols-7 gap-4 border-b border-gold-soft/5 py-3">
        {Array.from({ length: 7 }).map((_, col) => (
          <div key={col} className="h-3 rounded-sm bg-gold/5" />
        ))}
      </div>
    ))}
  </div>
);

/* ─── Helpers ──────────────────────────────────────────── */

const formatDate = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const formatCurrency = (amount: number) =>
  `Rs. ${amount.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

/* ─── Page Component ───────────────────────────────────── */

const FrequentCustomers = () => {
  const { isAuthenticated, loading: authLoading } = useAdmin();

  const [minOrders, setMinOrders] = useState(2);
  const [threshold, setThreshold] = useState(2);
  const [customers, setCustomers] = useState<FrequentCustomer[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const fetchData = useCallback(async (min: number) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getFrequentCustomers(min);
      setCustomers(data);
      setSearched(true);
    } catch (err) {
      if (err instanceof api.ApiError) {
        setError(err.message);
      } else {
        setError('Failed to load frequent customers');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSearch = () => {
    setThreshold(minOrders);
    fetchData(minOrders);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch();
  };

  if (authLoading) return <LoadingSpinner className="py-20" />;
  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;

  return (
    <AdminLayout>
      {/* ── Threshold Input ── */}
      <div className="mb-6 flex items-end gap-4">
        <div>
          <label
            htmlFor="min-orders"
            className="mb-1.5 block text-[11px] font-body font-medium uppercase tracking-[0.08em] text-muted"
          >
            Minimum Orders
          </label>
          <input
            id="min-orders"
            type="number"
            min={1}
            value={minOrders}
            onChange={(e) => setMinOrders(Math.max(1, parseInt(e.target.value) || 1))}
            onKeyDown={handleKeyDown}
            className="input-field w-24 text-center"
          />
        </div>
        <button
          onClick={handleSearch}
          disabled={loading}
          className="btn-primary px-6 py-2 text-xs disabled:opacity-50"
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </div>

      {/* ── Error State ── */}
      {error && (
        <div className="mb-6 flex items-center justify-between rounded-sm border border-red-800 bg-red-900/20 p-4">
          <p className="text-sm text-red-300">{error}</p>
          <button
            onClick={() => fetchData(threshold)}
            className="rounded-sm border border-red-700 px-3 py-1 text-xs text-red-300 transition-colors hover:bg-red-900/40"
          >
            Retry
          </button>
        </div>
      )}

      {/* ── Loading State ── */}
      {loading && <TableSkeleton />}

      {/* ── Initial State (no search yet) ── */}
      {!loading && !error && !searched && (
        <EmptyState
          icon="◆"
          title="No results yet"
          description="Enter a minimum order count above and click Search to find your frequent customers."
        />
      )}

      {/* ── Empty State (searched, no results) ── */}
      {!loading && !error && searched && customers.length === 0 && (
        <EmptyState
          icon="◇"
          title="No customers found"
          description={`No customers have placed ${threshold}+ orders yet.`}
        />
      )}

      {/* ── Results Table ── */}
      {!loading && !error && customers.length > 0 && (
        <div className="overflow-x-auto rounded-[10px] border border-gold-soft/15 bg-[#12141c]">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gold-soft/15">
                <th className="whitespace-nowrap px-4 py-3 text-[11px] font-body font-medium uppercase tracking-[0.08em] text-muted">
                  Customer Name
                </th>
                <th className="whitespace-nowrap px-4 py-3 text-[11px] font-body font-medium uppercase tracking-[0.08em] text-muted">
                  Email
                </th>
                <th className="whitespace-nowrap px-4 py-3 text-[11px] font-body font-medium uppercase tracking-[0.08em] text-muted">
                  Phone
                </th>
                <th className="whitespace-nowrap px-4 py-3 text-[11px] font-body font-medium uppercase tracking-[0.08em] text-muted">
                  Orders
                </th>
                <th className="whitespace-nowrap px-4 py-3 text-[11px] font-body font-medium uppercase tracking-[0.08em] text-muted">
                  Total Spent
                </th>
                <th className="whitespace-nowrap px-4 py-3 text-[11px] font-body font-medium uppercase tracking-[0.08em] text-muted">
                  Avg Order
                </th>
                <th className="whitespace-nowrap px-4 py-3 text-[11px] font-body font-medium uppercase tracking-[0.08em] text-muted">
                  Last Order
                </th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr
                  key={c.customer_email}
                  className="border-b border-gold-soft/5 transition-colors hover:bg-gold/[0.03]"
                >
                  <td className="px-4 py-3 font-medium text-cream">
                    {c.customer_name}
                  </td>
                  <td className="px-4 py-3">
                    <a
                      href={`mailto:${c.customer_email}`}
                      className="text-gold transition-colors hover:text-gold/80"
                    >
                      {c.customer_email}
                    </a>
                  </td>
                  <td className="px-4 py-3 text-muted">
                    <a
                      href={`tel:${c.customer_phone}`}
                      className="text-muted transition-colors hover:text-cream"
                    >
                      {c.customer_phone}
                    </a>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center rounded-sm bg-gold/10 px-2 py-0.5 text-xs font-semibold text-gold">
                      {c.total_orders}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium text-cream">
                    {formatCurrency(c.total_spent_pkr)}
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {formatCurrency(c.avg_order_value_pkr)}
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {formatDate(c.last_order_date)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Summary footer */}
          <div className="border-t border-gold-soft/10 px-4 py-3 text-xs text-muted">
            Showing {customers.length} customer{customers.length !== 1 ? 's' : ''} with {threshold}+ orders
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default FrequentCustomers;
