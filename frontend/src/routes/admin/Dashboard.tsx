import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import AdminLayout from '../../components/layout/AdminLayout';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { useAdmin } from '../../hooks/useAdmin';
import { useDashboard } from '../../hooks/useDashboard';
import type { RecentOrder } from '../../services/api';

/* ─── SVG Revenue Chart ────────────────────────────── */

interface RevenueDataPoint {
  day: string;
  amount: number;
}

interface RevenueChartProps {
  data: RevenueDataPoint[];
  period: 'weekly' | 'monthly' | 'yearly';
  onPeriodChange: (p: 'weekly' | 'monthly' | 'yearly') => void;
}

const RevenueChartCard = ({ data, period, onPeriodChange }: RevenueChartProps) => {
  const WIDTH = 600;
  const HEIGHT = 220;
  const PADDING = { top: 20, right: 20, bottom: 30, left: 50 };
  const chartW = WIDTH - PADDING.left - PADDING.right;
  const chartH = HEIGHT - PADDING.top - PADDING.bottom;

  const maxAmount = Math.max(...data.map((d) => d.amount), 1);
  const points = data.map((d, i) => ({
    x: PADDING.left + (i / Math.max(data.length - 1, 1)) * chartW,
    y: PADDING.top + chartH - (d.amount / maxAmount) * chartH,
    ...d,
  }));

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');

  // Gradient area path
  const areaPath = `${linePath} L${points[points.length - 1]?.x || 0},${PADDING.top + chartH} L${points[0]?.x || 0},${PADDING.top + chartH} Z`;

  // Y-axis ticks (4 nice values)
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({
    value: Math.round(maxAmount * f),
    y: PADDING.top + chartH - f * chartH,
  }));

  return (
    <div className="rounded-[10px] border border-gold-soft/15 bg-[#12141c] p-5">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-base font-semibold text-cream">Revenue Overview</h3>
        <div className="flex gap-1">
          {(['weekly', 'monthly', 'yearly'] as const).map((p) => (
            <button
              key={p}
              onClick={() => onPeriodChange(p)}
              className={`rounded-sm px-3 py-1 text-[11px] font-body font-medium uppercase tracking-wider transition-all ${
                period === p
                  ? 'bg-gold/15 text-gold'
                  : 'text-muted hover:bg-gold/5 hover:text-cream'
              }`}
            >
              {p === 'weekly' ? 'Weekly' : p === 'monthly' ? 'Monthly' : 'Yearly'}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      {data.length === 0 ? (
        <div className="flex h-[220px] items-center justify-center">
          <p className="text-sm text-muted">No revenue data yet</p>
        </div>
      ) : (
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="w-full"
          style={{ maxHeight: '240px' }}
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <linearGradient id="revenue-gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#d4af5a" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#d4af5a" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {yTicks.map((t) => (
            <g key={t.value}>
              <line
                x1={PADDING.left}
                y1={t.y}
                x2={WIDTH - PADDING.right}
                y2={t.y}
                stroke="rgba(212,175,90,0.08)"
                strokeDasharray="4 4"
              />
              <text
                x={PADDING.left - 8}
                y={t.y + 3}
                textAnchor="end"
                fill="#9a9488"
                fontSize="10"
                fontFamily="system-ui"
              >
                {t.value.toLocaleString()}
              </text>
            </g>
          ))}

          {/* Area fill */}
          <path d={areaPath} fill="url(#revenue-gradient)" />

          {/* Line */}
          <path d={linePath} fill="none" stroke="#d4af5a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

          {/* Data points */}
          {points.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r="3" fill="#d4af5a" stroke="#12141c" strokeWidth="2" />
          ))}

          {/* X-axis labels */}
          {points.length > 1 &&
            points.map((p, i) => (
              <text
                key={i}
                x={p.x}
                y={HEIGHT - 5}
                textAnchor="middle"
                fill="#9a9488"
                fontSize="10"
                fontFamily="system-ui"
              >
                {p.day}
              </text>
            ))}
        </svg>
      )}
    </div>
  );
};

/* ─── Recent Orders ────────────────────────────────── */

const statusStyles: Record<string, string> = {
  delivered: 'bg-green-500/15 text-green-400',
  shipped: 'bg-gold/15 text-gold',
  confirmed: 'bg-blue-500/15 text-blue-400',
  placed: 'bg-blue-500/15 text-blue-400',
  cancelled: 'bg-red-500/15 text-red-400',
  pending: 'bg-gold/15 text-gold',
};

const statusDot: Record<string, string> = {
  delivered: 'bg-green-400',
  shipped: 'bg-gold',
  confirmed: 'bg-blue-400',
  placed: 'bg-blue-400',
  cancelled: 'bg-red-400',
  pending: 'bg-gold',
};

const RecentOrdersCard = ({ orders }: { orders: RecentOrder[] }) => {
  return (
    <div className="rounded-[10px] border border-gold-soft/15 bg-[#12141c] p-5">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-base font-semibold text-cream">Recent Orders</h3>
        <Link
          to="/admin/orders"
          className="text-xs font-body font-medium tracking-wide text-gold transition-colors hover:text-gold/80"
        >
          View All &rarr;
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="flex h-[200px] items-center justify-center">
          <p className="text-sm text-muted">No recent orders</p>
        </div>
      ) : (
        <div className="space-y-1">
          {orders.map((order) => {
            const statusKey = order.status.toLowerCase();

            return (
              <div
                key={order.order_id}
                className="flex items-center justify-between gap-2 rounded-sm px-2 py-2.5 transition-colors hover:bg-gold/[0.04]"
              >
                <p className="truncate text-sm font-medium text-cream">
                  {order.customer_name}
                </p>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-sm px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider ${
                    statusStyles[statusKey] || 'bg-gold/10 text-muted'
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${statusDot[statusKey] || 'bg-gold'}`} />
                  {order.status}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

/* ─── Stat Card Skeleton ───────────────────────────── */

const StatCardSkeleton = () => (
  <div className="animate-pulse rounded-[10px] border border-gold-soft/15 bg-[#12141c] p-5">
    <div className="mb-2 h-3 w-16 rounded-sm bg-gold/10" />
    <div className="mb-2 h-7 w-24 rounded-sm bg-gold/10" />
    <div className="h-3 w-14 rounded-sm bg-gold/5" />
  </div>
);

const ChartSkeleton = () => (
  <div className="animate-pulse rounded-[10px] border border-gold-soft/15 bg-[#12141c] p-5">
    <div className="mb-4 h-4 w-36 rounded-sm bg-gold/10" />
    <div className="h-[200px] rounded-sm bg-gold/[0.04]" />
  </div>
);

const OrdersSkeleton = () => (
  <div className="animate-pulse rounded-[10px] border border-gold-soft/15 bg-[#12141c] p-5">
    <div className="mb-4 h-4 w-28 rounded-sm bg-gold/10" />
    <div className="space-y-3">
      {[1, 2, 3, 4, 5].map((n) => (
        <div key={n} className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-gold/10" />
          <div className="flex-1 space-y-1.5">
            <div className="h-3 w-28 rounded-sm bg-gold/10" />
            <div className="h-2.5 w-20 rounded-sm bg-gold/5" />
          </div>
          <div className="h-5 w-16 rounded-sm bg-gold/10" />
          <div className="h-3 w-14 rounded-sm bg-gold/5" />
        </div>
      ))}
    </div>
  </div>
);

/* ─── KPI Stat Card ────────────────────────────────── */

interface StatCardProps {
  label: string;
  value: string;
  change: number;
  icon: string;
}

const StatCard = ({ label, value, change, icon }: StatCardProps) => {
  const isPositive = change >= 0;

  return (
    <div className="rounded-[10px] border border-gold-soft/15 bg-[#12141c] p-5 transition-all duration-200 hover:border-gold-soft/30">
      <div className="mb-1 flex items-center justify-between">
        <span className="text-[11px] font-body font-medium uppercase tracking-[0.08em] text-muted">
          {label}
        </span>
        <span className="text-base opacity-60">{icon}</span>
      </div>
      <p className="mb-1 font-display text-[22px] font-bold text-cream">{value}</p>
      <div className="flex items-center gap-1.5">
        <span
          className={`inline-flex items-center gap-0.5 text-xs font-medium ${
            isPositive ? 'text-green-400' : 'text-red-400'
          }`}
        >
          <svg
            className={`h-3 w-3 ${isPositive ? '' : 'rotate-180'}`}
            viewBox="0 0 12 12"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M6 2L10 6M6 2L2 6M6 2V10"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {Math.abs(change)}%
        </span>
        <span className="text-[11px] text-muted">vs last month</span>
      </div>
    </div>
  );
};

/* ─── Main Dashboard Component ─────────────────────── */

const Dashboard = () => {
  const { isAuthenticated, loading: authLoading } = useAdmin();
  const { data, loading, error, refetch } = useDashboard();
  const [chartPeriod, setChartPeriod] = useState<'weekly' | 'monthly' | 'yearly'>('weekly');

  if (authLoading) return <LoadingSpinner className="py-20" />;
  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;

  return (
    <AdminLayout>
      {/* Loading state */}
      {loading && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </div>
          <div className="grid gap-5 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <ChartSkeleton />
            </div>
            <div>
              <OrdersSkeleton />
            </div>
          </div>
        </div>
      )}

      {/* Error state */}
      {error && !loading && (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="mb-4 rounded-full bg-red-500/10 p-4">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-red-400"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <p className="mb-4 text-sm text-muted">{error}</p>
          <button
            onClick={refetch}
            className="btn-secondary px-5 py-2 text-xs"
          >
            Retry
          </button>
        </div>
      )}

      {/* Dashboard content */}
      {data && !loading && !error && (
        <div className="space-y-5">
          {/* KPI Stat Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total Revenue"
              value={`Rs. ${data.kpis.total_revenue_current.toLocaleString()}`}
              change={data.kpis.revenue_change_pct}
              icon="◆"
            />
            <StatCard
              label="Total Orders"
              value={data.kpis.total_orders.toLocaleString()}
              change={data.kpis.orders_change_pct}
              icon="◇"
            />
            <StatCard
              label="New Customers"
              value={data.kpis.total_customers.toLocaleString()}
              change={data.kpis.customers_change_pct}
              icon="◆"
            />
            <StatCard
              label="Avg Order Value"
              value={`Rs. ${data.kpis.avg_order_value.toLocaleString()}`}
              change={data.kpis.avg_order_value_change_pct}
              icon="◇"
            />
          </div>

          {/* Chart + Recent Orders */}
          <div className="grid gap-5 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <RevenueChartCard
                data={
                  chartPeriod === 'weekly'
                    ? data.revenue_chart.weekly
                    : chartPeriod === 'monthly'
                      ? data.revenue_chart.monthly.map((m) => ({
                          day: m.month,
                          amount: m.amount,
                        }))
                      : data.revenue_chart.yearly.map((y) => ({
                          day: y.year,
                          amount: y.amount,
                        }))
                }
                period={chartPeriod}
                onPeriodChange={setChartPeriod}
              />
            </div>
            <div>
              <RecentOrdersCard orders={data.recent_orders} />
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default Dashboard;
