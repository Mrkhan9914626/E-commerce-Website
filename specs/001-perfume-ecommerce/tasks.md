# Tasks: Al-Noor Perfumes E-Commerce

**Input**: Design documents from `/specs/001-perfume-ecommerce/`
**Feature Branch**: `001-perfume-ecommerce`
**Date**: 2026-07-22

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/openapi.yaml, quickstart.md

**Tests**: Test tasks are included for pytest (backend) and Vitest (frontend).

---

## Phase 1: Setup (Project Initialization)

**Purpose**: Initialize the frontend project and verify the backend environment

- [X] T001 Initialize frontend project with Vite + React 18 + TypeScript in `frontend/package.json`, `frontend/vite.config.ts`, `frontend/tsconfig.json`
- [X] T002 [P] Configure Tailwind CSS with Al-Noor Perfumes brand theme (warm tones, gold accents, Middle Eastern aesthetic Latin typefaces) in `frontend/tailwind.config.ts` and `frontend/src/styles/index.css`
- [X] T003 [P] Configure frontend linting (ESLint + Prettier) in `frontend/.eslintrc.cjs` and `frontend/.prettierrc`
- [X] T004 Verify backend environment: check `backend/pyproject.toml` has all required deps (UUID, nanoid, cloudinary, python-jose, bcrypt, sqlmodel, alembic, pytest) and Docker Compose for PostgreSQL

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Create backend data layer per data model, build frontend infrastructure

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T005 [P] Create backend models per data-model.md (UUID PKs, SizeVariant entity, Product with shared stock, Order with display_id `ANP-XXXXX`, OrderLineItem snapshots, Admin) in `backend/app/models/`
- [X] T006 [P] Create Pydantic schemas per contracts/openapi.yaml in `backend/app/schemas/` — ProductSummary, ProductDetail, SizeVariant, AddToCartRequest, CartResponse, PlaceOrderRequest, OrderConfirmation, OrderDetail, AdminLoginRequest, AdminCreateProductRequest, ErrorResponse — ensure ALL error responses (4xx, 5xx) use the uniform ErrorResponse schema across every endpoint
- [X] T007 [P] Implement JWT auth with dual-token system (15-min access + 7-day refresh via HTTP-only cookies) in `backend/app/auth/jwt.py` and `backend/app/auth/dependencies.py`
- [X] T008 [P] Implement cart encryption/decryption utility for cookie-based cart storage in `backend/app/services/cart_service.py` (Fernet symmetric encryption)
- [X] T009 [P] Create Cloudinary storage service for product image uploads in `backend/app/storage.py`
- [X] T010 [P] Create DB seed script for admin user (default credentials from quickstart.md) in `backend/app/seed.py`
- [X] T011 [P] Create backend API routing structure (separate router modules) in `backend/app/api/` — wire up uniform error handlers using ErrorResponse schema on every router
- [X] T012 [P] Generate initial Alembic migration for the data model (UUID PKs, SizeVariant table, Order display ID) in `backend/alembic/versions/001_initial_schema.py`
- [X] T013 [P] Create frontend API client service with error handling in `frontend/src/services/api.ts`
- [X] T014 [P] Set up React Router v6 with route skeleton in `frontend/src/App.tsx` — all routes mapped with lazy loading
- [X] T015 Create CartContext and AdminContext providers in `frontend/src/context/CartContext.tsx` and `frontend/src/context/AdminContext.tsx`
- [X] T016 [P] Build reusable UI components (Button, Input, EmptyState, LoadingSpinner, ErrorMessage) in `frontend/src/components/ui/`
- [X] T017 [P] Build shared layout components (Header with cart badge + nav, Footer, AdminLayout) in `frontend/src/components/layout/`
- [X] T018 Create useCart hook in `frontend/src/hooks/useCart.ts` (add/remove/update quantity)
- [X] T019 Create useAdmin hook in `frontend/src/hooks/useAdmin.ts` (login/logout/session check)

**Checkpoint**: Foundation ready — backend models match spec, frontend skeleton works, API client connects

---

## Phase 3: User Story 1 — Browse Products and View Details (Priority: P1) 🎯 MVP

**Goal**: Visitors can browse the full product catalog grid and view product details with size variants and prices.

**Independent Test**: Load homepage → see all product cards (image + name) → click product → see detail page with description, size variants, and prices → variant shows "Out of Stock" when stock = 0.

- [X] T020 [P] [US1] Implement `GET /api/products` (list all products) in `backend/app/api/products.py`
- [X] T021 [P] [US1] Implement `GET /api/products/{product_id}` (product detail with all size variants) in `backend/app/api/products.py`
- [X] T022 [P] [US1] Create ProductCard component (image + name only) in `frontend/src/components/product/ProductCard.tsx`
- [X] T023 [P] [US1] Create ProductGrid component (responsive grid layout) in `frontend/src/components/product/ProductGrid.tsx`
- [X] T024 [P] [US1] Create SizeVariantSelector component (shows sizes with prices, disables at zero stock) in `frontend/src/components/product/SizeVariantSelector.tsx`
- [X] T025 [US1] Build Products listing page (fetches and displays product grid) in `frontend/src/routes/Products.tsx`
- [X] T026 [US1] Build ProductDetail page (shows full description, image, size variants with prices) in `frontend/src/routes/ProductDetail.tsx` — handles out-of-stock state (all variants disabled), loading spinner, and API error
- [X] T027 [US1] Build Home page (hero banner + featured products) in `frontend/src/routes/Home.tsx`

**Checkpoint**: US1 complete — product browse and detail flow works end-to-end

---

## Phase 4: User Story 2 — Add Items to Cart and Check Out as Guest (Priority: P1)

**Goal**: Customers can select a size variant, add to cart, view cart with quantity adjustment, and place a COD order as a guest.

**Independent Test**: Browse product → select size variant → add to cart → view cart → adjust quantity → proceed to checkout → fill in name/email/phone/address → place order → see order confirmation with Order ID.

- [X] T028 [P] [US2] Implement cart endpoints in `backend/app/api/cart.py`:
  - `GET /api/cart` — read encrypted cookie cart
  - `POST /api/cart` — add item with product_id, size_variant_id, quantity
  - `PATCH /api/cart/items/{item_id}` — update quantity
  - `DELETE /api/cart/items/{item_id}` — remove item
- [X] T029 [US2] Implement cart service (encrypted cookie read/write, validate stock, calculate totals) in `backend/app/services/cart_service.py`
- [X] T030 [P] [US2] Implement `POST /api/orders` (place order — read cart from cookie, decrement stock, generate ANP-XXXXX ID, create Order + OrderLineItems) in `backend/app/api/orders.py`
- [X] T031 [US2] Implement order service (stock validation, NanoID generator `ANP-` + 8-char custom alphabet, order creation, stock decrement) in `backend/app/services/order_service.py`
- [X] T032 [P] [US2] Create CartItem component with quantity controls and remove button in `frontend/src/components/cart/CartItem.tsx`
- [X] T033 [US2] Build Cart page (list items, show totals, "Checkout" CTA, empty state with browse link) in `frontend/src/routes/Cart.tsx`
- [X] T034 [US2] Build Checkout page (customer form: name, email, phone, delivery address; order summary; place order button) in `frontend/src/routes/Checkout.tsx` — validates Pakistan phone format (+923/03)
- [X] T035 [US2] Build OrderConfirmation page (show Order ID ANP-XXXXX, line items, delivery details, customer info for manual record) in `frontend/src/routes/OrderConfirmation.tsx` — handles refresh without resubmitting

**Checkpoint**: US2 complete — full guest purchase flow works end-to-end

---

## Phase 5: User Story 3 — Look Up Order Status (Priority: P2)

**Goal**: Customers can enter their Order ID and view current order status, line items, and delivery details.

**Independent Test**: Enter valid Order ID (e.g., ANP-7X3K2F9R) → see order status, items, and delivery details. Enter invalid ID → see friendly error message.

- [X] T036 [US3] Implement `GET /api/orders/lookup/{order_id}` (lookup by display ID with status, line items, delivery details) in `backend/app/api/orders.py` — returns 404 with error response for invalid IDs
- [X] T037 [US3] Create OrderStatusBadge component (color-coded by status: Placed, Confirmed, Shipped, Delivered, Cancelled) in `frontend/src/components/order/OrderStatusBadge.tsx`
- [X] T038 [US3] Build OrderLookup page (input field for Order ID, submit button, displays order details on success, error message on 404) in `frontend/src/routes/OrderLookup.tsx`

**Checkpoint**: US3 complete — order lookup works end-to-end

---

## Phase 6: User Story 4 — Admin Manages Products (Priority: P1)

**Goal**: Admin can log in, view dashboard, and add/edit/delete products with size variants and image upload.

**Independent Test**: Admin logs in → sees empty dashboard → creates product with name, description, image, variants → product appears on live storefront → edits product → changes reflect immediately → deletes product → removed from storefront.

- [X] T039 [P] [US4] Implement admin auth endpoints (`POST /api/admin/login`, `POST /api/admin/refresh`, `POST /api/admin/logout`, `GET /api/admin/me`) in `backend/app/api/admin/auth.py` — tokens in HTTP-only cookies; new login invalidates previous session (refresh token rotation)
- [X] T040 [P] [US4] Implement admin product management endpoints in `backend/app/api/admin/products.py`:
  - `POST /api/admin/products` (multipart: name, description, image file ≤5MB, stock, variants JSON) — validate file size and format (JPEG/PNG/WebP)
  - `PUT /api/admin/products/{id}` (update product — variants REPLACE existing)
  - `DELETE /api/admin/products/{id}` (cascade deletes variants)
- [X] T041 [P] [US4] Build Admin Login page with form validation in `frontend/src/routes/admin/Login.tsx` — redirects to dashboard on success, shows error on failure
- [X] T042 [P] [US4] Create AdminLayout component (sidebar nav for Products/Orders, auth guard) in `frontend/src/components/layout/AdminLayout.tsx`
- [X] T043 [US4] Build Admin Dashboard page (overview cards, quick links) in `frontend/src/routes/admin/Dashboard.tsx`
- [X] T044 [US4] Build ProductManagement page (table of products with add/edit/delete, product form with image upload, size variant editor, stock input) in `frontend/src/routes/admin/ProductManagement.tsx`

**Checkpoint**: US4 complete — admin can manage products end-to-end

---

## Phase 7: User Story 5 — Admin Manages Orders (Priority: P2)

**Goal**: Admin can view all orders and update their status through the fulfilment lifecycle.

**Independent Test**: Admin logs in → sees orders list with status, customer info, total → selects order → updates status from Placed → Confirmed → Shipped → Delivered → change visible on order lookup page.

- [X] T045 [P] [US5] Implement admin order management endpoints in `backend/app/api/admin/orders.py`:
  - `GET /api/admin/orders` (list all orders with status, customer, total)
  - `GET /api/admin/orders/{id}` (full order detail with line items)
  - `PATCH /api/admin/orders/{id}` (update status — validates transition: Placed→Confirmed→Shipped→Delivered, any→Cancelled)
- [X] T046 [US5] Build OrderManagement page (orders table listing all orders with status, customer details, and total; click to view detail; status update dropdown) in `frontend/src/routes/admin/OrderManagement.tsx`

**Checkpoint**: US5 complete — admin can manage orders end-to-end

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Edge cases, error handling, empty states, and final validation

- [X] T047 [P] Build 404 Not Found page with navigation back to home in `frontend/src/routes/NotFound.tsx`
- [X] T048 Add empty states: "Coming soon" for no products, "Your cart is empty" for empty cart, "No orders yet" for admin orders
- [X] T049 [P] Handle edge cases: stock validation at checkout (show notification if item went out of stock), cart deletion for out-of-stock items, order confirmation page refresh safety (no re-submit)
- [X] T050 [P] Implement responsive design: mobile-first, hamburger menu on small screens, minimum 44px tap targets, touch-friendly interactions
- [X] T051 [P] Set up Cloudinary image transformations (thumbnails w_200,h_200,c_fill) for product cards
- [X] T052 Add frontend error boundaries and global error handling
- [X] T053 [P] Add Django-style admin accessible navigation: "Back to Products" from detail page, "Continue Shopping" from cart, breadcrumbs
- [X] T054 Run quickstart.md validation — verify all setup steps work from scratch in `docs/quickstart-validation.md`
- [X] T055 [P] Implement rate limiting on admin login endpoint and public API in `backend/app/middleware/rate_limit.py` — configurable limits, 401/429 error responses
- [X] T056 [P] Perform pre-deployment security audit — dependency scan, OWASP Top 10, admin auth review in `docs/security-audit.md`
- [X] T057 [P] Perform WCAG 2.1 AA accessibility audit — keyboard nav, ARIA, screen-reader support in `docs/accessibility-audit.md`
- [X] T058 [P] Verify performance targets — product listing <2s, checkout <3min, order lookup <1s in `docs/performance.md`

---

## Phase 9: Tests

**Purpose**: Comprehensive test coverage for all user stories

### Test Configuration

- [X] T059 [P] Create backend test configuration with `conftest.py` (in-memory SQLite, SizeVariant fixtures, UUID support) in `backend/tests/conftest.py`
- [X] T060 [P] Set up Vitest + React Testing Library for frontend tests in `frontend/vite.config.ts` and `frontend/src/test-setup.ts`

### US1 — Browse Products Tests

- [X] T061 [P] [US1] Test product listing endpoint returns all products with correct summary shape in `backend/tests/test_products.py`
- [X] T062 [P] [US1] Test product detail endpoint returns full product with size variants in `backend/tests/test_products.py`
- [X] T063 [P] [US1] Test product detail returns 404 for non-existent product in `backend/tests/test_products.py`
- [X] T064 [P] [US1] Test out-of-stock product shows all variants as unavailable in `backend/tests/test_products.py`

### US2 — Cart & Checkout Tests

- [X] T065 [P] [US2] Test add to cart returns updated cart with correct item in `backend/tests/test_cart.py`
- [X] T066 [P] [US2] Test update cart item quantity in `backend/tests/test_cart.py`
- [X] T067 [P] [US2] Test remove cart item in `backend/tests/test_cart.py`
- [X] T068 [P] [US2] Test add to cart with zero stock returns error in `backend/tests/test_cart.py`
- [X] T069 [P] [US2] Test place order creates order with correct status and decrements stock in `backend/tests/test_orders.py`
- [X] T070 [P] [US2] Test place order with out-of-stock item returns 400 in `backend/tests/test_orders.py`
- [X] T071 [P] [US2] Test order ID format matches `ANP-XXXXX` pattern in `backend/tests/test_orders.py`

### US3 — Order Lookup Tests

- [X] T072 [P] [US3] Test order lookup by display ID returns full order details in `backend/tests/test_orders.py`
- [X] T073 [P] [US3] Test order lookup with non-existent ID returns 404 in `backend/tests/test_orders.py`

### US4 — Admin Products Tests

- [X] T074 [P] [US4] Test admin login with valid credentials sets cookie in `backend/tests/test_admin.py`
- [X] T075 [P] [US4] Test admin login with invalid credentials returns 401 in `backend/tests/test_admin.py`
- [X] T076 [P] [US4] Test admin create product with variants in `backend/tests/test_admin.py`
- [X] T077 [P] [US4] Test admin update product in `backend/tests/test_admin.py`
- [X] T078 [P] [US4] Test admin delete product in `backend/tests/test_admin.py`
- [X] T079 [P] [US4] Test unauthenticated admin endpoints return 401 in `backend/tests/test_admin.py`

### US5 — Admin Orders Tests

- [X] T080 [P] [US5] Test admin list orders returns all orders in `backend/tests/test_admin.py`
- [X] T081 [P] [US5] Test admin get order detail in `backend/tests/test_admin.py`
- [X] T082 [P] [US5] Test admin update order status (valid transition) in `backend/tests/test_admin.py`
- [X] T083 [P] [US5] Test admin update order status (invalid transition) returns 400 in `backend/tests/test_admin.py`

### Integration Tests

- [X] T084 [US1+US2+US3] Full flow: admin creates product → customer browses → adds to cart → places order → looks up order in `backend/tests/test_integration.py`
- [X] T085 Frontend smoke test: renders product grid without crashing in `frontend/src/__tests__/Products.test.tsx`

---

## Dependencies & Execution Order

### Phase Dependencies

```
Phase 1 (Setup) ──────────────────────┐
                                      ↓
Phase 2 (Foundational) ←──────────────┘
  │  ▲ BLOCKS ALL USER STORIES ▲
  ↓
┌─────────────────────────────────────────┐
│  Phase 3: US1 Browse Products (P1) 🎯  │ ← MVP scope
├─────────────────────────────────────────┤
│  Phase 4: US2 Cart & Checkout (P1)      │
├─────────────────────────────────────────┤
│  Phase 5: US3 Order Lookup (P2)         │
├─────────────────────────────────────────┤
│  Phase 6: US4 Admin Products (P1)       │
├─────────────────────────────────────────┤
│  Phase 7: US5 Admin Orders (P2)         │
└─────────────────────────────────────────┘
                      ↓
         Phase 8: Polish & Cross-Cutting
         Phase 9: Tests (can overlap with dev)
```

### User Story Dependencies

- **US1 (P1)**: Can start after Phase 2 — No dependencies on other stories
- **US2 (P1)**: Can start after Phase 2 — Depends on US1 (needs products to exist in cart) but API is independent — add test products in fixtures
- **US3 (P2)**: Can start after Phase 2 — Depends on US2 (needs orders to exist) but API is independent
- **US4 (P1)**: Can start after Phase 2 — Independent of US1-US3 (admin creates/manages products)
- **US5 (P2)**: Can start after Phase 2 — Depends on US2 (needs orders to manage) but API is independent

### Parallel Opportunities

- All Phase 1 tasks marked [P] can run in parallel
- All Phase 2 tasks marked [P] can run in parallel
- Once Phase 2 completes, US1, US2, and US4 can all start in parallel (they serve different user types)
- US3 depends on US2 (needs orders), US5 depends on US2 (needs orders to manage)
- All test tasks marked [P] within the same story can run in parallel
- Backend and frontend for the same story can be built in parallel by different developers

### Within Each User Story

1. Backend endpoints first (data layer)
2. Frontend routes/pages (presentation layer)
3. Integration test for the full flow

---

## Implementation Strategy

### MVP First (US1 + US2 + US4)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories)
3. Complete Phase 3: US1 — Browse Products (P1)
4. Complete Phase 4: US2 — Cart & Checkout (P1)
5. Complete Phase 6: US4 — Admin Products (P1)
6. **STOP and VALIDATE**: Full customer → admin flow works
   - Admin adds products → Customer browses → Adds to cart → Checks out
7. Deploy MVP

### Incremental Delivery

1. Setup + Foundational → Foundation ready
2. US1 Browse Products → Products visible on storefront ✅
3. US4 Admin Products → Admin can populate catalog ✅
4. US2 Cart & Checkout → Customer can purchase ✅ (MVP complete!)
5. US3 Order Lookup → Customer can track order
6. US5 Admin Orders → Admin can manage fulfilment

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: US1 Browse Products (frontend) + US3 Order Lookup
   - Developer B: US2 Cart & Checkout (backend + frontend)
   - Developer C: US4 Admin Products + US5 Admin Orders
3. Stories complete and integrate independently

---

## Summary

| Phase | User Story | Priority | Tasks | Parallelizable |
|-------|-----------|----------|-------|---------------|
| 1 | Setup | — | 4 | 2 |
| 2 | Foundational | — | 15 | 10 |
| 3 | US1 Browse Products | P1 | 8 | 6 |
| 4 | US2 Cart & Checkout | P1 | 8 | 3 |
| 5 | US3 Order Lookup | P2 | 3 | 1 |
| 6 | US4 Admin Products | P1 | 6 | 3 |
| 7 | US5 Admin Orders | P2 | 2 | 1 |
| 8 | Polish | — | 12 | 8 |
| 9 | Tests | — | 27 | 25 |
| **Total** | | | **85** | **59** |
