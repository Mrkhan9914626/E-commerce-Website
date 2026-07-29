# Frequent Customers Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an admin page that lists customers who have placed at least N orders, where N is entered by the admin.

**Architecture:** Backend aggregates from the existing `orders` table (no new DB migrations). Frontend adds a new admin page with a threshold input and results table, following existing admin patterns.

**Tech Stack:** FastAPI (Python), SQLModel/SQLAlchemy, React (TypeScript), React Router

## Global Constraints

- No new database table or migration — all data derived from `orders`
- All admin endpoints protected by existing `AdminDep` dependency
- Frontend page follows existing admin patterns (skeleton loading, error state, empty state)
- Use `func` aggregate functions from SQLModel/SQLAlchemy, not raw SQL
- Customer name and phone taken from their most recent order (they may vary across orders)

---

### Task 1: Backend schema and service

**Files:**
- Create: `backend/app/schemas/frequent_customer.py`
- Create: `backend/app/services/frequent_customer_service.py`

**Interfaces:**
- Produces: `FrequentCustomer` Pydantic model (with `customer_name`, `customer_email`, `customer_phone`, `total_orders`, `total_spent_pkr`, `avg_order_value_pkr`, `last_order_date`)
- Produces: `get_frequent_customers(session, min_orders: int) -> list[dict]`

- [ ] **Step 1: Create the Pydantic schema**

Write `backend/app/schemas/frequent_customer.py`:

```python
from datetime import datetime
from pydantic import BaseModel


class FrequentCustomer(BaseModel):
    customer_name: str
    customer_email: str
    customer_phone: str
    total_orders: int
    total_spent_pkr: float
    avg_order_value_pkr: float
    last_order_date: datetime
```

- [ ] **Step 2: Create the service**

Write `backend/app/services/frequent_customer_service.py`:

```python
from datetime import datetime, timezone
from sqlmodel import Session, select, func
from sqlalchemy import case
from app.models.order import Order, OrderStatus


def get_frequent_customers(session: Session, min_orders: int) -> list[dict]:
    """Return customers with at least `min_orders` orders, sorted by order count desc."""
    # Fetch all orders sorted by most recent first
    statement = select(Order).order_by(Order.created_at.desc())
    orders = session.exec(statement).all()

    # Aggregate by customer email in Python
    # (Orders are already sorted desc, so the first encounter of each email
    #  has the latest name and phone)
    groups: dict[str, dict] = {}
    seen_email: set[str] = set()

    for order in orders:
        email = order.customer_email
        if email not in groups:
            groups[email] = {
                "customer_name": order.customer_name,
                "customer_email": email,
                "customer_phone": order.customer_phone,
                "total_orders": 0,
                "total_spent_pkr": 0.0,
                "last_order_date": order.created_at,
            }
        groups[email]["total_orders"] += 1
        if order.status != OrderStatus.CANCELLED:
            groups[email]["total_spent_pkr"] += order.total_pkr

    # Filter by threshold and compute derived fields
    result = []
    for g in groups.values():
        if g["total_orders"] >= min_orders:
            g["avg_order_value_pkr"] = round(
                g["total_spent_pkr"] / g["total_orders"], 2
            )
            result.append(g)

    # Sort by total orders desc, then total spent desc
    result.sort(key=lambda x: (-x["total_orders"], -x["total_spent_pkr"]))
    return result
```

- [ ] **Step 3: Commit**

```bash
git add backend/app/schemas/frequent_customer.py backend/app/services/frequent_customer_service.py
git commit -m "feat: add frequent customer schema and service"
```

---

### Task 2: Backend API router + registration

**Files:**
- Create: `backend/app/api/admin/frequent_customers.py`
- Modify: `backend/app/main.py` (add router import and include)

**Interfaces:**
- Consumes: `get_frequent_customers(session, min_orders)` from Task 1, `FrequentCustomer` schema
- Produces: `GET /api/admin/frequent-customers?min_orders=2` endpoint

- [ ] **Step 1: Create the router**

Write `backend/app/api/admin/frequent_customers.py`:

```python
from fastapi import APIRouter, Query
from app.db import SessionDep
from app.auth.dependencies import AdminDep
from app.schemas.frequent_customer import FrequentCustomer
from app.services import frequent_customer_service

router = APIRouter(tags=["Admin Frequent Customers"])


@router.get(
    "/api/admin/frequent-customers",
    response_model=list[FrequentCustomer],
)
def list_frequent_customers(
    min_orders: int = Query(default=2, ge=1, description="Minimum number of orders"),
    session: SessionDep = SessionDep,
    admin: AdminDep = AdminDep,
):
    """List customers who have placed at least `min_orders` orders."""
    return frequent_customer_service.get_frequent_customers(session, min_orders)
```

- [ ] **Step 2: Register the router in main.py**

Edit `backend/app/main.py` — add import after the existing admin imports (around line 8):

```python
from app.api.admin import (auth as admin_auth, products as admin_products,
    orders as admin_orders, contact_messages as admin_contact_messages,
    dashboard as admin_dashboard, frequent_customers as admin_frequent_customers)
```

Then register it after the other admin routers (after line 67):

```python
app.include_router(admin_frequent_customers.router)
```

- [ ] **Step 3: Commit**

```bash
git add backend/app/api/admin/frequent_customers.py backend/app/main.py
git commit -m "feat: add frequent customers API endpoint"
```

---

### Task 3: Frontend API types and function

**Files:**
- Modify: `frontend/src/services/api.ts`

- [ ] **Step 1: Add the FrequentCustomer interface and API function**

Add after the `DashboardResponse` interface (around line 356), before the `getDashboard` function:

```typescript
export interface FrequentCustomer {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  total_orders: number;
  total_spent_pkr: number;
  avg_order_value_pkr: number;
  last_order_date: string;
}
```

Add the API function after `getDashboard` (around line 359):

```typescript
export const getFrequentCustomers = (minOrders: number) =>
  request<FrequentCustomer[]>(`/admin/frequent-customers?min_orders=${minOrders}`);
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/services/api.ts
git commit -m "feat: add frequent customers API types and function"
```

---

### Task 4: Frontend Frequent Customers page

**Files:**
- Create: `frontend/src/routes/admin/FrequentCustomers.tsx`

**Interfaces:**
- Consumes: `FrequentCustomer` type and `getFrequentCustomers()` from Task 3
- Produces: Full page component with loading, error, empty, and results states

- [ ] **Step 1: Create the page component**

Write `frontend/src/routes/admin/FrequentCustomers.tsx`:

```tsx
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
  const [threshold, setThreshold] = useState(2); // committed value for the search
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
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/routes/admin/FrequentCustomers.tsx
git commit -m "feat: add frequent customers admin page"
```

---

### Task 5: Navigation and routing

**Files:**
- Modify: `frontend/src/components/layout/AdminLayout.tsx` (add nav item)
- Modify: `frontend/src/App.tsx` (add lazy import and route)

- [ ] **Step 1: Add nav item in AdminLayout**

Edit `frontend/src/components/layout/AdminLayout.tsx` — add between Orders and Messages in `navItems` (around line 9):

```tsx
{ to: '/admin/frequent-customers', label: 'Frequent Customers', icon: '◆' },
```

The array should now read:
```tsx
const navItems = [
  { to: '/admin', label: 'Dashboard', icon: '◆' },
  { to: '/admin/products', label: 'Products', icon: '◇' },
  { to: '/admin/orders', label: 'Orders', icon: '◇' },
  { to: '/admin/frequent-customers', label: 'Frequent Customers', icon: '◆' },
  { to: '/admin/contact-messages', label: 'Messages', icon: '◇' },
  { to: '/admin/change-password', label: 'Settings', icon: '◇' },
];
```

- [ ] **Step 2: Add lazy import and route in App.tsx**

Edit `frontend/src/App.tsx` — add the import after `OrderManagement` (around line 30):

```typescript
const FrequentCustomers = lazy(() => import('./routes/admin/FrequentCustomers'));
```

Add the route after the `/admin/orders` route (after line 62):

```tsx
<Route path="/admin/frequent-customers" element={<FrequentCustomers />} />
```

- [ ] **Step 3: Commit**

```bash
git add frontend/src/components/layout/AdminLayout.tsx frontend/src/App.tsx
git commit -m "feat: add Frequent Customers nav item and route"
```

---

### Task 6: End-to-end test

- [ ] **Step 1: Start both servers and test the feature**

```bash
# Terminal 1: Start backend
cd /d/AGENTIC_ AI/qasim/E-commerce-website/backend
python -m uvicorn app.main:app --reload

# Terminal 2: Test the API
curl -s "http://localhost:8000/api/admin/frequent-customers?min_orders=2"
```

Expected: JSON array of customers with 2+ orders, or `[]` if none exist yet.

- [ ] **Step 2: Start frontend and verify the page loads**

```bash
cd /d/AGENTIC_ AI/qasim/E-commerce-website/frontend
npm run dev
```

Navigate to `/admin/frequent-customers` in the browser. Verify:
- Page loads with the threshold input (default 2)
- Searching with various thresholds works
- Empty state shows when no customers match
- Error state shows and retry works
- Table renders correctly with formatted values
- Nav item is highlighted when on the page
