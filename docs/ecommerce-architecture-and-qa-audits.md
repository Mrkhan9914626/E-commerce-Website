# E-commerce architecture and QA audits

Review date: 2026-10-04  
Application: Al-Noor Perfumes  
Scope: The working-tree implementation, including existing uncommitted changes, at the time of review.

This report records both audits conducted in this conversation. No application fixes were made during either audit. Findings describe the reviewed implementation, not a guarantee about a deployed environment. This document was subsequently created at the user's request.

## Audit 1: Architecture and security-sensitive areas

The application is a guest-checkout storefront with a separate admin area and **Cash on Delivery only**. The review covered source code, database migrations, deployment configuration, and test coverage. This first audit was static: the application, tests, and migrations were not run.

### Architecture

| Area | Architecture and behavior |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Tailwind, and React Router. Pages are lazy-loaded. React Context manages cart and admin session state. A shared API client sends cookies and automatically refreshes expired admin access tokens. |
| Backend | Python FastAPI monolith organized into API routers, Pydantic schemas, business services, SQLModel models, and authentication middleware/dependencies. |
| Database | PostgreSQL through synchronous SQLModel/SQLAlchemy sessions. Alembic owns schema changes. Money uses `NUMERIC(12,2)`; timestamps use timezone-aware storage. |
| Deployment | Vite proxies `/api` during development. Docker/Nginx and a Render deployment template provide production options. Backend startup runs migrations before Uvicorn. |

Main entry points: [App.tsx](../frontend/src/App.tsx), [api.ts](../frontend/src/services/api.ts), and [main.py](../backend/app/main.py).

### Authentication and data relationships

Customers have no accounts. Admin passwords use Argon2; authentication uses HTTP-only JWT cookies with configurable Secure/SameSite flags, 15-minute access tokens, and seven-day refresh tokens. Backend `AdminDep` protects management endpoints and enforces initial password changes. Logout and password changes invalidate existing sessions through `token_version`. All admins share the same permissions; there is no granular role system.

Database relationships:

- **Product -> SizeVariant:** one-to-many; each size has its own price and inventory.
- **Order -> OrderLineItem:** one-to-many; each line references a product and variant while preserving purchased name, size, and price.
- **Admin, Review, ContactMessage:** independent tables. Reviews describe the shop, without product or verified-purchase relationships.
- Customer details live directly on orders. Frequent-customer reporting groups orders by email.

### Cart, checkout, payment, and orders

The cart resides in a seven-day Fernet-encrypted HTTP-only cookie containing variant IDs and quantities, with a 25-line limit. The backend resolves product details and current prices from the database.

Checkout supports the cart and a Buy Now route-state draft. Both ultimately submit quantities and variant references. The server recalculates prices, locks variant rows, checks stock, creates the order and snapshot line items, decrements inventory, and commits the transaction. It then clears the cart and schedules notification emails.

Payment is entirely offline: **no payment gateway, payment transaction model, webhook, refund processing, or cash-collection status exists**. Dashboard revenue counts non-cancelled order values, including undelivered orders.

The lifecycle is `Placed -> Confirmed -> Shipped -> Delivered`. Cancellation is permitted before delivery and restores stock. Orders are archived rather than deleted. Confirmation pages can reload order details using the public display ID.

### API surface

All paths below are relative to `/api`.

| Area | Endpoints |
| --- | --- |
| Products | `GET /products`, `GET /products/top-sellers`, `GET /products/{id}` |
| Cart | `GET/POST/DELETE /cart`; `PATCH/DELETE /cart/items/{id}` |
| Orders | `POST /orders`; `GET /orders/lookup/{id}` |
| Public submissions | `POST /contact`; `GET/POST /reviews` |
| Admin authentication | `POST /admin/login`, `POST /admin/refresh`, `POST /admin/logout`, `POST /admin/change-password`; `GET /admin/me` |
| Admin products | `GET/POST /admin/products`; `GET/PUT/DELETE /admin/products/{id}` |
| Admin orders | `GET /admin/orders`; `GET/PATCH/DELETE /admin/orders/{id}` |
| Admin dashboard | `GET /admin/dashboard` |
| Frequent customers | `GET /admin/frequent-customers` |
| Contact management | `GET /admin/contact-messages`; `GET/DELETE /admin/contact-messages/{id}` |
| Review moderation | `GET /admin/reviews`; `PATCH/DELETE /admin/reviews/{id}` |

### Products, uploads, and external services

Admins manage descriptions, size variants, prices, stock, and featured products. Products with order history are archived; unused products can be deleted. Referenced variants are retained to preserve order history.

Product creation accepts optional JPEG/PNG/WebP uploads, checks MIME type, signatures, and a 5 MB limit, then uploads through a temporary file to **Cloudinary**. Product updates currently have no image-replacement endpoint.

Other integrations are optional **SMTP** notifications, **WhatsApp click-to-chat**, Google Fonts, and a Picsum image. Email delivery uses in-process background tasks without a durable queue or retries.

### Security-sensitive areas and findings

1. **Order privacy:** Anyone possessing an order ID can retrieve the customer's name, email, phone, address, items, and notes. There is no ownership check or additional verification. See [public order lookup](../backend/app/api/orders.py).
2. **Inventory integrity:** Checkout does not reject archived products. Order archiving restores inventory even for delivered orders. Cancellation/restoration checks do not lock the order row, creating a potential concurrent double-restoration race. See [order service](../backend/app/services/order_service.py) and [order administration](../backend/app/api/admin/orders.py).
3. **Checkout replay and abuse:** There is no server-side idempotency key or customer verification. Repeated submissions can create additional COD orders and consume stock. Rate limiting is process-local.
4. **Cookie and proxy trust:** No explicit CSRF token or Origin validation is implemented; protection relies substantially on cookie configuration. With trusted-proxy mode enabled, the limiter trusts the first forwarded IP, while the supplied Nginx configuration appends incoming values. The Render template also omits `ENVIRONMENT=production`.
5. **Uploads and validation:** Uploads are read completely before the size check, signature validation is shallow, and product creation parses raw variant JSON without the typed validation used for updates. Uploading before validating product data can leave orphaned Cloudinary assets. See [upload handling](../backend/app/api/admin/products.py).
6. **Secrets and personal data:** Database credentials, JWT/Fernet keys, Cloudinary credentials, and SMTP credentials are critical configuration boundaries. When SMTP is unset, notification logging includes customer/order information.

Existing tests cover pricing tampering, authentication, cart behavior, stock changes, moderation, and frontend route guards. Backend tests use SQLite with rate limiting disabled, so they do not establish PostgreSQL locking behavior, migration correctness, or production abuse protection.

## Audit 2: Functional QA and edge cases

The review found **27 functional and security-related issues**, including reproducible inventory corruption, checkout total mismatches, and authentication edge cases. No fixes or application/test-file changes were made.

### Verification and limitations

| Check | Result |
| --- | --- |
| Existing backend tests | **103 passed**, 27 deprecation warnings |
| Existing frontend tests | **15 passed**; includes a jsdom `window.scrollTo` warning |
| TypeScript check | **Passed** |
| ESLint | **Failed**: two Fast Refresh warnings exceed the configured zero-warning limit |
| Additional QA probes | Isolated API requests, simulated stale database sessions, and rendered React components |

Commands used for the existing checks:

```text
# backend directory, using the existing virtual environment
.venv\Scripts\python.exe -B -m pytest tests -q -p no:cacheprovider

# frontend directory
npm.cmd test -- --no-cache
node_modules\.bin\tsc.cmd --noEmit --incremental false
npm.cmd run lint
```

Backend test processes used temporary QA environment settings, disabled SMTP delivery, and the suite's disposable SQLite database. Additional probe scripts were executed through standard input rather than saved as application or test files. Frontend probes rendered actual components with mocked dependencies.

PostgreSQL concurrency, real-browser behavior, Cloudinary, and SMTP delivery were not exercised. Findings marked **source-traced** were verified through implementation flow rather than live reproduction. The stock-restoration race was reproduced as a stale-session interleaving, not as concurrent requests against PostgreSQL.

ESLint warnings occur in [AdminContext.tsx](../frontend/src/context/AdminContext.tsx) and [CartContext.tsx](../frontend/src/context/CartContext.tsx), for `react-refresh/only-export-components`.

Customer signup, customer profiles, password reset, search/filtering, coupons, online payments, and refund processing are **not implemented**. Guest checkout and COD are explicitly part of the existing scope; these absent capabilities are not classified as broken implementations.

### QA-01: Hidden cart items can change the order total or block checkout

- **Severity:** High
- **Files:** [cart.py](../backend/app/api/cart.py), [orders.py](../backend/app/api/orders.py), [order_service.py](../backend/app/services/order_service.py).
- **How to reproduce:** Add two products to a cart. Archive one product with order history, then refresh the cart and submit checkout. Repeat with a permanently deleted product.
- **Expected behavior:** Checkout processes exactly the visible, available items or explicitly asks the customer to resolve unavailable items.
- **Actual behavior:** Cart rendering hides archived/deleted items, but checkout reads the original cookie. Reproduced a visible **Rs. 250** cart becoming a **Rs. 350** order. Deleted hidden items instead produce an error asking customers to remove something they cannot see. Archived variants also remain directly orderable.
- **Recommended fix:** Share cart validation between display and checkout, reject archived products, and explicitly reconcile unavailable lines.

### QA-02: Saving an old admin form overwrites inventory changes

- **Severity:** High
- **Files:** [ProductManagement.tsx](../frontend/src/routes/admin/ProductManagement.tsx), [product_service.py](../backend/app/services/product_service.py).
- **How to reproduce:** Open a product with stock 10 for editing. Purchase two units in another session. Change only the product name and save the original form.
- **Expected behavior:** Stock remains 8.
- **Actual behavior:** The form resubmits its old stock value, restoring stock to **10**. Reproduced.
- **Recommended fix:** Separate inventory adjustments from descriptive edits and use version checks to reject stale updates.

### QA-03: Archiving orders creates incorrect stock and fulfillment states

- **Severity:** High
- **Files:** [admin/orders.py](../backend/app/api/admin/orders.py), [order_service.py](../backend/app/services/order_service.py).
- **How to reproduce:** Deliver an order, then archive it. Separately, archive a placed order and subsequently confirm it through the API.
- **Expected behavior:** Delivered inventory stays sold. An archived open order cannot continue fulfillment after its inventory has been released.
- **Actual behavior:** Archiving a delivered order restores stock. An archived placed order can still become Confirmed while its stock remains restored. Both reproduced.
- **Recommended fix:** Make archiving independent of inventory. Require a valid cancellation or return workflow before releasing stock.

### QA-04: Concurrent cancellation/restoration can credit stock twice

- **Severity:** High
- **Files:** [admin/orders.py](../backend/app/api/admin/orders.py), [order_service.py](../backend/app/services/order_service.py).
- **How to reproduce:** Have two sessions load the same un-restored order, then let both restore its inventory.
- **Expected behavior:** Restoration happens exactly once.
- **Actual behavior:** A stale-session simulation produced **11 units instead of 10**. Variant locks do not protect the earlier `stock_restored` check on the order.
- **Recommended fix:** Lock or atomically update the order before checking status/restoration, inside the same transaction. Add PostgreSQL concurrency tests.

### QA-05: Retried checkout creates duplicate orders

- **Severity:** High
- **Files:** [Checkout.tsx](../frontend/src/routes/Checkout.tsx), [orders.py](../backend/app/api/orders.py).
- **How to reproduce:** Submit the same Buy Now request twice, as can happen after a response is lost and the customer retries.
- **Expected behavior:** A retry of the same checkout returns the original order.
- **Actual behavior:** Two order IDs are created and stock is decremented twice. Reproduced.
- **Recommended fix:** Generate a checkout idempotency key and enforce uniqueness transactionally on the server.

### QA-06: Checkout can place an order above the displayed total

- **Severity:** High
- **Files:** [Checkout.tsx](../frontend/src/routes/Checkout.tsx), [order_service.py](../backend/app/services/order_service.py).
- **How to reproduce:** Load checkout at Rs. 100. Change the variant price to Rs. 200 in admin, then submit the existing checkout.
- **Expected behavior:** Show the revised price and require acceptance before ordering.
- **Actual behavior:** The order is created for **Rs. 200** without reconfirmation. Reproduced.
- **Recommended fix:** Keep server-authoritative pricing, but validate a quote/version and return a price-change response before creating the order.

### QA-07: Order ID alone exposes customer personal information

- **Severity:** High
- **Files:** [orders.py](../backend/app/api/orders.py), [order.py schemas](../backend/app/schemas/order.py).
- **How to reproduce:** From an unauthenticated session, request `/api/orders/lookup/{someone-elses-order-id}`.
- **Expected behavior:** Detailed personal information requires proof of access to that order.
- **Actual behavior:** HTTP 200 exposes email, phone, delivery address, and notes. Reproduced.
- **Recommended fix:** Introduce verified order access and return a restricted public tracking schema. This is a privacy weakness in the current ID-only lookup design.

### QA-08: Initial password-change requirement can be bypassed

- **Severity:** High
- **Files:** [admin/auth.py](../backend/app/api/admin/auth.py), [ChangePassword.tsx](../frontend/src/routes/admin/ChangePassword.tsx).
- **How to reproduce:** Log in with the seeded password. Submit that same password as both the current and new password.
- **Expected behavior:** Require a different password.
- **Actual behavior:** The request succeeds, clears `must_change_password`, and unlocks administration. Reproduced: protected access changed from **403 to 200**.
- **Recommended fix:** Reject a new password that verifies against the existing hash.

### QA-09: Failed logout silently leaves the server session active

- **Severity:** High
- **Files:** [AdminContext.tsx](../frontend/src/context/AdminContext.tsx), [AdminLayout.tsx](../frontend/src/components/layout/AdminLayout.tsx).
- **How to reproduce:** Log in, make the logout request fail, then restore connectivity and reload.
- **Expected behavior:** Clearly report that server logout failed and allow retry.
- **Actual behavior:** The UI clears its local state without an error; session restoration authenticates the user again. Reproduced with a failed-request component probe.
- **Recommended fix:** Propagate logout failure, retry server revocation, and avoid presenting an unconfirmed logout as successful.

### QA-10: Valid international Pakistani phone numbers are rejected

- **Severity:** High
- **Files:** [Checkout.tsx](../frontend/src/routes/Checkout.tsx), [order.py schemas](../backend/app/schemas/order.py).
- **How to reproduce:** Enter `+923001234567` at checkout. Compare with the shorter `+92300123456`.
- **Expected behavior:** Accept the valid international number and reject the shortened one.
- **Actual behavior:** The valid number blocks submission; the shortened number passes frontend validation. Reproduced in the rendered form.
- **Recommended fix:** Normalize phone numbers and enforce matching frontend/backend validation rules.

### QA-11: Products and orders become unreachable after list limits

- **Severity:** High
- **Files:** [api.ts](../frontend/src/services/api.ts), [products.py](../backend/app/api/products.py), [admin/products.py](../backend/app/api/admin/products.py), [admin/orders.py](../backend/app/api/admin/orders.py).
- **How to reproduce:** Create more than 100 products/orders or more than 200 admin-visible products, then use the normal listing pages.
- **Expected behavior:** Every record remains reachable.
- **Actual behavior:** The API returns only its default page; frontend requests have no pagination controls. Reproduced limits: **100 storefront products, 200 admin products, 100 orders**.
- **Recommended fix:** Add frontend pagination/load-more and API pagination metadata.

### QA-12: Buy Now deletes the customer's existing cart

- **Severity:** Medium
- **Files:** [orders.py](../backend/app/api/orders.py), [Checkout.tsx](../frontend/src/routes/Checkout.tsx), [OrderConfirmation.tsx](../frontend/src/routes/OrderConfirmation.tsx).
- **How to reproduce:** Put items in the cart, then complete a separate Buy Now purchase.
- **Expected behavior:** Preserve cart items outside that purchase.
- **Actual behavior:** The backend unconditionally deletes the cart cookie; confirmation also clears the cart. Reproduced.
- **Recommended fix:** Clear only the purchased cart checkout, leaving unrelated Buy Now cart contents intact.

### QA-13: Revisiting confirmation clears a newly populated cart

- **Severity:** Medium
- **Files:** [OrderConfirmation.tsx](../frontend/src/routes/OrderConfirmation.tsx).
- **How to reproduce:** Complete an order, add new items, then revisit the confirmation history entry carrying the previous order state.
- **Expected behavior:** Viewing an old order has no cart side effects.
- **Actual behavior:** Each mount with `passedOrder` invokes `clearCart()`. Two mounts produced two clear calls.
- **Recommended fix:** Perform cart cleanup only as part of successful checkout, never when viewing confirmation.

### QA-14: Cart accepts quantities that cannot be purchased

- **Severity:** Medium
- **Files:** [cart.py](../backend/app/api/cart.py), [Checkout.tsx](../frontend/src/routes/Checkout.tsx).
- **How to reproduce:** With stock 2, add one unit and update its cart quantity to 3.
- **Expected behavior:** Reject or clearly flag the unavailable quantity when changed.
- **Actual behavior:** Cart update returns **200 with quantity 3**; checkout later fails with **400**. Reproduced.
- **Recommended fix:** Check availability during quantity changes and revalidate again at checkout.

### QA-15: Quantity limits differ between cart and Buy Now

- **Severity:** Medium
- **Files:** [cart.py](../backend/app/api/cart.py), [order_service.py](../backend/app/services/order_service.py), [order.py schemas](../backend/app/schemas/order.py).
- **How to reproduce:** Add 50 units, then one more. Separately, submit two direct-order lines for the same variant with quantity 50 each.
- **Expected behavior:** Consistently enforce the 50-unit limit per variant.
- **Actual behavior:** Cart reaches 51 but cannot checkout; duplicate direct lines successfully purchase 100. Reproduced.
- **Recommended fix:** Aggregate by variant before validating, and enforce cumulative limits in all paths.

### QA-16: Available products initially appear sold out

- **Severity:** Medium
- **Files:** [ProductCard.tsx](../frontend/src/components/product/ProductCard.tsx), [products.py](../backend/app/api/products.py).
- **How to reproduce:** Make the smallest/first variant unavailable while another size remains stocked.
- **Expected behavior:** Select an available variant and show purchasing actions.
- **Actual behavior:** The card selects `variants[0]`, displays Out of Stock, and hides Add to Cart/Buy Now despite the backend providing an available default. Reproduced.
- **Recommended fix:** Initialize from `default_variant_id` or the first stocked variant.

### QA-17: Cart does not identify selected sizes

- **Severity:** Medium
- **Files:** [CartItem.tsx](../frontend/src/components/cart/CartItem.tsx).
- **How to reproduce:** Add two sizes of the same perfume and view the cart.
- **Expected behavior:** Each line displays its bottle size.
- **Actual behavior:** The component renders product name and price but omits `size_ml`. Confirmed through rendering.
- **Recommended fix:** Display the selected size beside the product name.

### QA-18: Checkout hides cart errors and loading state

- **Severity:** Medium
- **Files:** [Checkout.tsx](../frontend/src/routes/Checkout.tsx), [CartContext.tsx](../frontend/src/context/CartContext.tsx).
- **How to reproduce:** Cause a quantity update to fail, or open checkout while cart loading is pending.
- **Expected behavior:** Show the request error or loading indicator.
- **Actual behavior:** Checkout does not consume the context's error/loading values. Probes showed an invisible quantity error and Your cart is empty during loading.
- **Recommended fix:** Render context errors/loading, propagate failed mutations, and prevent submission while cart changes are unresolved.

### QA-19: Removing a previously purchased variant silently fails

- **Severity:** Medium
- **Files:** [ProductManagement.tsx](../frontend/src/routes/admin/ProductManagement.tsx), [product_service.py](../backend/app/services/product_service.py).
- **How to reproduce:** Sell a 30 ml variant, then remove it from the admin form while retaining another size.
- **Expected behavior:** Retire it from sale while retaining historical references, or explain why removal is blocked.
- **Actual behavior:** Save succeeds, but the removed variant remains in the returned product and storefront. Reproduced.
- **Recommended fix:** Support variant retirement and exclude retired variants from browsing and checkout.

### QA-20: Product image replacement is silently ignored

- **Severity:** Medium
- **Evidence:** Source-traced.
- **Files:** [ProductManagement.tsx](../frontend/src/routes/admin/ProductManagement.tsx), [admin/products.py](../backend/app/api/admin/products.py).
- **How to reproduce:** Edit a product, select a different image, and save.
- **Expected behavior:** Replace the image.
- **Actual behavior:** The edit form accepts the file, but its JSON update request omits it; the update endpoint has no image replacement support.
- **Recommended fix:** Add an authenticated replacement endpoint or multipart update flow with asset cleanup.

### QA-21: Top Seller is discarded during product creation

- **Severity:** Medium
- **Files:** [ProductManagement.tsx](../frontend/src/routes/admin/ProductManagement.tsx), [admin/products.py](../backend/app/api/admin/products.py).
- **How to reproduce:** Enable Top Seller when creating a product.
- **Expected behavior:** Create the product with the flag enabled.
- **Actual behavior:** The frontend omits the field and the creation endpoint does not accept it. A request explicitly sending it still returned `is_top_seller: false`.
- **Recommended fix:** Include and validate the field throughout product creation.

### QA-22: Existing product descriptions cannot be cleared

- **Severity:** Low
- **Files:** [ProductManagement.tsx](../frontend/src/routes/admin/ProductManagement.tsx), [product_service.py](../backend/app/services/product_service.py).
- **How to reproduce:** Delete all description text and save.
- **Expected behavior:** Store an empty description.
- **Actual behavior:** The frontend sends `null`, which the service interprets as leave unchanged. Reproduced.
- **Recommended fix:** Distinguish an omitted field from an explicitly cleared value.

### QA-23: Malformed product variants produce server errors

- **Severity:** Medium
- **Files:** [admin/products.py](../backend/app/api/admin/products.py), [product_service.py](../backend/app/services/product_service.py).
- **How to reproduce:** Create a product with multipart `variants=[{}]`.
- **Expected behavior:** A field-specific validation response without side effects.
- **Actual behavior:** HTTP **500**. Creation parses raw dictionaries instead of using the typed validation applied to updates. Reproduced.
- **Recommended fix:** Validate the complete creation payload before uploading images or writing records.

### QA-24: Backend validation errors lose their useful messages

- **Severity:** Medium
- **Files:** [api.ts](../frontend/src/services/api.ts), [Checkout.tsx](../frontend/src/routes/Checkout.tsx).
- **How to reproduce:** Submit a one-character customer name or another value accepted by frontend checks but rejected by backend constraints.
- **Expected behavior:** Identify the invalid field and explain the requirement.
- **Actual behavior:** FastAPI's 422 error array becomes An unexpected error occurred, with no field mapping. Reproduced against the actual API-client parser.
- **Recommended fix:** Parse validation arrays and align frontend rules with backend schemas.

### QA-25: Confirmation can retain obsolete order status

- **Severity:** Medium
- **Files:** [OrderConfirmation.tsx](../frontend/src/routes/OrderConfirmation.tsx).
- **How to reproduce:** Reach confirmation after checkout, change the order status in admin, then revisit the original history entry.
- **Expected behavior:** Fetch and display the current order.
- **Actual behavior:** Router-state order data suppresses fetching. The component probe made **zero lookup requests** when order state existed.
- **Recommended fix:** Revalidate by URL order ID on mount; use router state only as an initial display value.

### QA-26: Confirmation promises fulfillment and email delivery prematurely

- **Severity:** Medium
- **Evidence:** Source-traced.
- **Files:** [OrderConfirmation.tsx](../frontend/src/routes/OrderConfirmation.tsx), [notification_service.py](../backend/app/services/notification_service.py).
- **How to reproduce:** Place an order with SMTP disabled, or view a cancelled order's confirmation URL.
- **Expected behavior:** Distinguish order placement from admin confirmation and avoid guaranteeing an email that was not sent.
- **Actual behavior:** The page always says the order is confirmed and an email will arrive. SMTP may be disabled or fail; the actual order may be Placed or Cancelled.
- **Recommended fix:** Make wording status-aware and expose notification state if delivery promises are shown.

### QA-27: A new admin login does not invalidate the previous session

- **Severity:** Medium
- **Files:** [admin/auth.py](../backend/app/api/admin/auth.py), [spec.md](../specs/001-perfume-ecommerce/spec.md).
- **How to reproduce:** Log into the same admin account from two independent clients.
- **Expected behavior:** Under the documented single-session requirement, the second login invalidates the first.
- **Actual behavior:** Both sessions retain authenticated access; both returned HTTP 200. Reproduced.
- **Recommended fix:** Either revoke previous sessions on login or explicitly revise the requirement to support multiple sessions with session management.
