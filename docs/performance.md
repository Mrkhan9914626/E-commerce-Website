# Performance Targets & Verification

**Date**: 2026-07-22  
**Project**: Al-Noor Perfumes E-Commerce

---

## Success Criteria (from spec)

| Criterion | Target | Measurement Method | Status |
|-----------|--------|-------------------|--------|
| SC-001 | Complete checkout in <3 min from browse | Manual timed test | ⏳ Verify |
| SC-002 | Product listing loads in <2s | Lighthouse / `curl -w` | ⏳ Verify |
| SC-003 | Admin add product in <1 min | Manual timed test | ⏳ Verify |
| SC-004 | Order lookup returns in <1s | `curl -w` or Lighthouse | ⏳ Verify |

---

## Frontend Performance

### Optimization Techniques Applied

| Technique | Status | Location |
|-----------|--------|----------|
| Lazy-loaded routes | ✅ | `React.lazy()` + `Suspense` on all routes in `App.tsx` |
| Image lazy loading | ✅ | `loading="lazy"` on all product card images |
| Tailwind CSS purging | ✅ | `content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}']` — only used classes in bundle |
| Cloudinary CDN images | ✅ | Images served via Cloudinary CDN with auto-format and quality |
| Responsive images | ⚠️ | Add `srcSet` with Cloudinary width transformations |

### Bundle Size Budget (Production Build)

```bash
cd frontend && npm run build && npx vite-bundle-analyzer
```

| Asset | Target | Actual | Status |
|-------|--------|--------|--------|
| Main JS bundle | <150 KB gzip | — | ⏳ Measure |
| CSS | <20 KB gzip | — | ⏳ Measure |
| Total page weight | <500 KB | — | ⏳ Measure |

### Lighthouse Targets

| Metric | Target | Status |
|--------|--------|--------|
| First Contentful Paint | <1.5s | ⏳ Measure |
| Largest Contentful Paint | <2.5s | ⏳ Measure |
| Time to Interactive | <3.5s | ⏳ Measure |
| Cumulative Layout Shift | <0.1 | ⏳ Measure |

---

## Backend Performance

### API Response Time Targets

| Endpoint | Target p95 | Database Queries | Status |
|----------|-----------|-----------------|--------|
| `GET /api/products` | <500ms | 1 (SELECT all products) | ✅ Design |
| `GET /api/products/{id}` | <500ms | 2 (product + eager load variants) | ✅ Design |
| `GET /api/cart` | <100ms | 0 (file-system cookie) | ✅ Design |
| `POST /api/cart` | <200ms | 2 (validate product + variant) | ✅ Design |
| `POST /api/orders` | <1s | 3+ (validate, decrement, create) | ✅ Design |
| `GET /api/orders/lookup/{id}` | <300ms | 1 (query by indexed display_id) | ✅ Design |
| `POST /api/admin/login` | <500ms | 1 (find admin + verify hash) | ✅ Design |
| All admin endpoints | <500ms | 1-3 queries | ✅ Design |

### Database Indexes

| Table | Indexed Columns | Purpose |
|-------|----------------|---------|
| `products` | `id` (PK) | Fast product lookup |
| `size_variants` | `product_id` | Fast variant lookup by product |
| `orders` | `order_id_display` (unique) | Fast order lookup by display ID |
| `order_line_items` | `order_id` | Fast line item lookup by order |

---

## Load Testing

### Recommended Tools

| Tool | Use Case | Command |
|------|----------|---------|
| `locust` | Simulate concurrent users | `locust -f locustfile.py --host http://localhost:8000` |
| `hey` | Quick endpoint load test | `hey -n 1000 -c 10 http://localhost:8000/api/products` |
| `autocannon` | Node.js HTTP benchmarking | `npx autocannon -c 10 -d 10 http://localhost:5173/api/products` |

### Sample Load Test Script (locustfile.py)

```python
from locust import HttpUser, task, between

class PerfumeShopUser(HttpUser):
    wait_time = between(1, 5)

    @task(3)
    def browse_products(self):
        self.client.get("/api/products")

    @task(2)
    def view_product(self):
        self.client.get("/api/products/some-uuid")

    @task(1)
    def lookup_order(self):
        self.client.get("/api/orders/lookup/ANP-TEST1234")

    @task(1)
    def admin_login(self):
        self.client.post("/api/admin/login", json={
            "username": "admin",
            "password": "alnoor-admin-2026"
        })
```

### Performance Bottleneck Checklist

| Potential Bottleneck | Mitigation | Status |
|---------------------|-----------|--------|
| PostgreSQL connection pool | Connection pooling via `create_engine(pool_size=10, max_overflow=20)` | ⏳ Configure |
| No caching layer | Add Redis for product listing cache in v2 | 📋 Future |
| Large image uploads | 5MB limit enforced; Cloudinary handles resizing | ✅ Done |
| SQL N+1 queries | Variants loaded eagerly via SQLModel relationship | ✅ Done |
| Cookie size limits | Cart cookie stays under 4KB browser limit | ✅ Design |

---

## Verification Results

| Test | Result | Notes |
|------|--------|-------|
| Frontend build with lazy loading | ⏳ | Run `npm run build` |
| Backend startup time | ⏳ | Measure `uvicorn app.main:app` cold start |
| API endpoint response times | ⏳ | Run `curl -w` against each endpoint |
| Lighthouse performance score | ⏳ | Run `lighthouse http://localhost:5173` |
| Load test (10 concurrent users) | ⏳ | Run locust or hey |

---

## Sign-off

| Criterion | Target | Actual | Verified By | Date |
|-----------|--------|--------|-------------|------|
| SC-001 | <3 min checkout | | | |
| SC-002 | <2s product listing | | | |
| SC-003 | <1 min admin add | | | |
| SC-004 | <1s order lookup | | | |

*Run verification tests after deployment and fill in actual values.*
