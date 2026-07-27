# Frequent Customers Feature — Design Spec

**Date:** 2026-07-27
**Project:** Al-Noor Perfumes E-commerce
**Status:** Approved

---

## 1. Overview

Add an admin-facing "Frequent Customers" page that lets the admin enter a minimum order threshold and see all customers who have placed at least that many orders, ranked by order count.

**Benefit:** Identifies loyal/returning customers at a glance, enables targeted business decisions (e.g., reach out to top customers, analyze repeat purchase patterns), and surfaces customer lifetime value without needing a full CRM.

---

## 2. Architecture

The feature follows the existing admin module pattern, with no new database table or migration.

```
Frontend (React)                    Backend (FastAPI)
┌──────────────────────┐           ┌──────────────────────────────────┐
│ FrequentCustomers    │  GET       │ frequent_customers router (new)  │
│ page (new)           │──/api/────▶│                                 │
│                      │  admin/    │       │                         │
│  threshold input     │  frequent- │       ▼                         │
│  results table       │  customers?│ frequent_customer_service (new)  │
│  loading / empty /   │  min_orders│                                 │
│  error / ready       │  =3       │  ┌─ SELECT + GROUP BY email     │
│  states              │◀──────────│  └─ HAVING COUNT(id) >= N       │
└──────────────────────┘  JSON     └──────────────────────────────────┘
```

### Data source

All data is derived from the existing `orders` table. No `customers` table exists — each order stores customer name, email, and phone independently. Customers are identified by their `customer_email`.

### Auth

Protected by the existing `AdminDep` dependency (session-based cookie auth). Same as all other admin endpoints.

---

## 3. Backend

### 3.1 New endpoint

```
GET /api/admin/frequent-customers?min_orders=2
```

**Query parameters:**
| Param | Type | Default | Description |
|---|---|---|---|
| `min_orders` | int (>= 1) | 2 | Minimum number of orders a customer must have |

**Response:** `200 OK` with JSON array:
```json
[
  {
    "customer_name": "Muhammad Ali",
    "customer_email": "ali@example.com",
    "customer_phone": "+92 300 1234567",
    "total_orders": 5,
    "total_spent_pkr": 27500.00,
    "avg_order_value_pkr": 5500.00,
    "last_order_date": "2026-07-20T14:30:00+00:00"
  }
]
```

Returns an empty array `[]` when no customers meet the threshold.

**Note on data quality:** A customer may use slightly different names or phone numbers across orders (e.g., "M. Ali" vs "Muhammad Ali"). The query groups only by `customer_email` and picks the **most recent name and phone** from each customer's latest order via correlated subqueries.

**SQL (conceptual):**
```sql
SELECT
    o.customer_email,
    (SELECT o2.customer_name FROM orders o2
     WHERE o2.customer_email = o.customer_email
     ORDER BY o2.created_at DESC LIMIT 1) AS customer_name,
    (SELECT o2.customer_phone FROM orders o2
     WHERE o2.customer_email = o.customer_email
     ORDER BY o2.created_at DESC LIMIT 1) AS customer_phone,
    COUNT(o.id) AS total_orders,
    SUM(CASE WHEN o.status != 'Cancelled' THEN o.total_pkr ELSE 0 END) AS total_spent_pkr,
    MAX(o.created_at) AS last_order_date
FROM orders o
GROUP BY o.customer_email
HAVING COUNT(o.id) >= :min_orders
ORDER BY total_orders DESC, total_spent_pkr DESC
```

**Implementation approach:** Use SQLAlchemy `func` aggregates with a two-step Python approach — first run the grouped query, then for each group fetch the most recent name/phone from the latest order. This avoids complex subqueries and is easily testable.

### 3.2 New files

| File | Purpose |
|---|---|
| `backend/app/schemas/frequent_customer.py` | Pydantic response model |
| `backend/app/services/frequent_customer_service.py` | Query logic (SQLModel) |
| `backend/app/api/admin/frequent_customers.py` | FastAPI router |

### 3.3 Modified files

| File | Change |
|---|---|
| `backend/app/main.py` | Register the new router (`admin_frequent_customers.router`) |

---

## 4. Frontend

### 4.1 New admin page

`frontend/src/routes/admin/FrequentCustomers.tsx`

**Layout (top to bottom):**
1. **Page heading** — "Frequent Customers"
2. **Threshold input** — a number input with label "Minimum Orders", default value `2`, and a "Search" button
3. **Results area** — transitions through 4 states:

| State | What the user sees |
|---|---|
| **Initial** (no search yet) | Input visible, results area shows a prompt like *"Enter a minimum order count and click Search"* |
| **Loading** | Skeleton rows (matching existing skeleton pattern from Dashboard) |
| **Empty** | *"No customers have placed {min_orders}+ orders yet."* |
| **Results** | Table with columns below |

**Table columns:**
| Column | Description |
|---|---|
| Customer Name | `customer_name` |
| Email | `customer_email`, clickable `mailto:` |
| Phone | `customer_phone`, clickable `tel:` |
| Orders | `total_orders` count |
| Total Spent | Formatted as `Rs. X,XXX` |
| Avg Order | Formatted as `Rs. X,XXX` |
| Last Order | Formatted date (e.g., "Jul 20, 2026") |

The table rows are sorted by total_orders descending (handled by the backend).

### 4.2 New / modified files

| File | Change |
|---|---|
| `frontend/src/routes/admin/FrequentCustomers.tsx` | New page component |
| `frontend/src/services/api.ts` | Add `FrequentCustomer` interface and `getFrequentCustomers()` function |
| `frontend/src/components/layout/AdminLayout.tsx` | Add "Frequent Customers" nav item between Orders and Messages |
| `frontend/src/App.tsx` (or route config) | Add `/admin/frequent-customers` route |

### 4.3 Reusable patterns

All states (skeleton loading, empty state, error state) follow the same pattern used in the existing Dashboard and OrderManagement pages:

- **Loading:** Skeleton rows with `animate-pulse`
- **Error:** Centered error message with a Retry button
- **Empty:** Centered icon + message

---

## 5. Error handling

| Scenario | Backend behavior | Frontend behavior |
|---|---|---|
| `min_orders < 1` | `422` validation error (FastAPI default) | Show inline validation on the input |
| Query error | `500` internal error (caught by global handler) | Show error banner with Retry button |
| Unauthenticated | `401` (existing admin auth) | Redirect to `/admin/login` |
| No results | Return `[]` | Show empty state message |

---

## 6. No new database migration

This feature uses only aggregation queries on the existing `orders` table. No schema changes are needed.

---

## 7. Future considerations (out of scope)

- Clicking a customer row to see their full order history
- Export to CSV
- Email marketing integration (bulk reach out to frequent customers)
- Promotional discount targeting frequent customers
