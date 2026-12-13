# E-commerce security audit

Audit date: 2026-10-04. Scope: the current working tree, including existing uncommitted changes, relevant Git history, dependency locks, deployment configuration, and frontend-to-backend flows. Companion report: [architecture and QA audits](ecommerce-architecture-and-qa-audits.md).

No application code, tests, dependencies, credentials, or deployment settings were changed for this audit. This report is a documentation addition. Live customer data and live Cloudinary/SMTP services were not used.

## Executive assessment

No unauthenticated admin takeover or Critical vulnerability was demonstrated. The highest priorities are a committed Cloudinary secret, public order lookup exposing customer information without ownership verification, and anonymous cash-on-delivery orders consuming inventory without customer verification or reservation expiry.

Additional High risks depend on deployment conditions: CSRF when an attacker's request carries an admin cookie, spoofed proxy headers defeating rate limits, and oversized multipart requests reaching the backend without an ingress size cap. These conditions are explicitly separated from confirmed default-configuration exploits below.

The application has meaningful protections: server-derived prices, authenticated encrypted carts, Argon2 password hashes, a fixed JWT algorithm, token-type checks, database-backed session revocation, and backend admin authorization. Their presence does not close the business-logic and deployment gaps identified here.

## Trust boundaries and verification

| Boundary | Assessment |
| --- | --- |
| Browser to public API | Treat variant IDs, quantities, order IDs, customer details, headers and duplicate requests as attacker-controlled. Prices are correctly reloaded from the database; identity and purchase intent are not verified. |
| Browser cookie to admin API | JWT signature, type, expiry, admin existence and token version are checked. Browser-supplied cookies still need CSRF protection. |
| Reverse proxy to API | Client-IP trust is controlled by a boolean, without validating the sending proxy or sanitizing the header chain. |
| Multipart request to parser and storage | The parser consumes file bodies before admin authorization; application size checks happen afterward. Cloudinary is a separate validation, billing and credential boundary. |
| Order workflow to inventory | Checkout locks variant rows, but aggregate quantity limits, product availability, restoration and concurrent admin edits have gaps. |
| Customer data to tracking response and logs | Tracking exposes full customer details to holders of an order ID; notification fallback logs message bodies. |
| Dependency locks to deployed container | The Python Docker build installs broad requirements rather than the audited lockfile. |

Verification used existing tests, source tracing, isolated FastAPI requests with an in-memory database, mocked external delivery/upload operations, frontend probes from the preceding QA audit, and dependency advisory lookups. Actual authentication and rate limiting were retained in dedicated security probes; only the test database dependency was replaced.

- Existing security regression suite: **27 passed**, with 12 warnings. Command: `python -B -m pytest tests/test_security_regressions.py -q -p no:cacheprovider`, using isolated test configuration. The equivalent final run invoked `pytest.main` with these arguments after setting environment variables in memory.
- The first final-verification attempt stopped before collecting tests because a SQLite application URL was incompatible with the PostgreSQL engine's pool options. The successful rerun used an inert PostgreSQL placeholder for engine initialization; test fixtures supplied the in-memory database. No application change was needed. The 12 warnings concerned deprecated TestClient/httpx integration and an HTTP status constant.
- The preceding QA audit recorded **103 backend tests and 15 frontend tests passing**. Those complete suites were not rerun as part of this security audit. Its TypeScript check passed; lint reported two React Refresh export-rule violations.
- Existing backend fixtures disable rate limiting and use SQLite schema creation. Passing tests therefore do not establish production PostgreSQL locking, migration correctness, proxy behavior or throttling. Dedicated probes exercised rate limiting separately.
- Tested 14 representative anonymous admin read/write requests: all returned **401**. Unsigned JWTs, incorrectly signed JWTs, and refresh tokens used as access tokens were rejected.
- Direct-request probes covered order ownership, duplicate lines, forged prices/status fields, archived products, CSRF, proxy-header throttling, multipart parsing, password-change enforcement and token replay.
- No live penetration test, destructive load test, production database concurrency test or provider credential validation was performed. Findings describe the inspected code, not an independently verified production deployment.

## Findings

### SEC-01 — Cloudinary credential remains exposed in Git history

**Severity:** High. **Exploitability:** Confirmed disclosure; validity at Cloudinary was deliberately not tested.

**Vulnerable code/location:** Historical `backend/.env.example`, including `HEAD:backend/.env.example` line 7 and commit `e8668859dec8`. The current working copy has been cleaned, but the committed secret remains retrievable. The application consumes it through [config.py](../backend/app/config.py) and [storage.py](../backend/app/storage.py).

**Attack/reproduction:** Read the committed example file or its history. The Cloudinary secret in that revision matches the local environment's current configured value. An attacker with repository/history access could use a still-valid credential to authenticate provider operations, manipulate assets or incur costs, subject to the account's permissions. Secret values are intentionally omitted here.

**Expected / actual:** Examples contain placeholders and exposed credentials are revoked. Actual history still contains the credential and local configuration still uses the same value. A historical JWT secret was also found, but it does **not** match the current local JWT secret; current JWT forgery was not established.

**Minimal fix:** Revoke/rotate the exposed Cloudinary credential, replace it in each environment, and verify the old credential is invalid. Then remove sensitive historical content through a coordinated repository cleanup and add secret scanning. Audit deployments for reuse of historical JWT/cart secrets; rotate and invalidate sessions wherever reuse is found. Removing the current example value alone is insufficient.

### SEC-02 — Public order lookup discloses customer data without ownership verification

**Severity:** High. **Exploitability:** Confirmed for anyone who knows another customer's order ID.

**Vulnerable code:** [orders.py](../backend/app/api/orders.py), `lookup_order`, lines 143–179; [order_service.py](../backend/app/services/order_service.py), `get_order_by_display_id`.

**Attack/reproduction:** Submit `GET /api/orders/lookup/{another_order_id}` without cookies. The isolated probe returned **200** with customer email, phone, address and notes, in addition to order contents and status.

**Expected / actual:** Full customer details require ownership proof. Actual authorization consists solely of knowing the display ID. IDs are randomized with roughly 40 bits of entropy; practical exhaustive guessing was **not** demonstrated. Shared receipts, screenshots, support records or logs can expose an ID without establishing ownership.

**Minimal fix:** Require a separate high-entropy tracking capability or verified customer session/OTP for private order details. Return only minimal status information from any intentionally public tracking view, and exclude internal notes and unnecessary PII.

### SEC-03 — Anonymous orders can drain inventory; duplicate lines bypass quantity limits

**Severity:** High. **Exploitability:** Confirmed public API abuse; no admin session or payment needed.

**Vulnerable code:** [order.py](../backend/app/schemas/order.py), `PlaceOrderRequest.direct_items`, line 23; [orders.py](../backend/app/api/orders.py), `place_order`; [order_service.py](../backend/app/services/order_service.py), `create_order`, lines 68–161.

**Attack/reproduction:** Submit a syntactically valid customer and two `direct_items` entries for the same variant, each with quantity 50. With sufficient stock, the API accepted **100 units** and decremented inventory. Repeat with fabricated contact details. The list has no declared maximum length, there is no verified customer requirement, and unconfirmed orders do not automatically expire. Replaying a successful checkout creates another order.

**Expected / actual:** Quantity limits apply to the aggregate variant quantity, and scarce inventory cannot be indefinitely committed by unverified purchase claims. Actual limits apply per submitted line; unauthenticated COD requests immediately consume stock. Existing per-IP throttling slows requests but does not validate intent or bound a single large order.

**Minimal fix:** Aggregate duplicate variants before checking limits, cap line count and total units, and apply checkout-specific abuse limits. Use idempotency keys for retries. Release unconfirmed reservations after a deadline and require confirmation/verification before long-lived allocation. Idempotency alone does not stop deliberately distinct bogus orders.

### SEC-04 — Archived products remain purchasable through direct checkout

**Severity:** Medium. **Exploitability:** Confirmed; requires a previously known variant ID.

**Vulnerable code:** [order_service.py](../backend/app/services/order_service.py), product lookup around line 112; [cart.py](../backend/app/api/cart.py), cart filtering; [admin/products.py](../backend/app/api/admin/products.py), archive-on-delete behavior.

**Attack/reproduction:** Archive a product that has order history. Public detail becomes **404**, but submit its retained variant ID to `POST /api/orders` using `direct_items`. The probe returned **201** and consumed stock.

**Expected / actual:** Product removal also prevents new purchases. Actual checkout checks variant existence and stock without enforcing the parent's archive state.

**Minimal fix:** Recheck product availability/archive status inside the checkout transaction and reject archived items consistently in cart mutations and direct purchases.

### SEC-05 — Cookie-authenticated admin mutations lack CSRF validation

**Severity:** High when exploitable. **Exploitability:** Conditional on the browser sending an admin cookie to the attacker's request.

**Vulnerable code:** [main.py](../backend/app/main.py), middleware registration; [auth/dependencies.py](../backend/app/auth/dependencies.py); [admin/products.py](../backend/app/api/admin/products.py), form-based create endpoint; [config.py](../backend/app/config.py), cookie settings.

**Attack/reproduction:** Send a simple cross-origin form POST to `/api/admin/products` with an existing valid admin cookie and `Origin: https://attacker.example`. The server created a product (**201**) without an allowed-origin response header. CORS denied reading the response but did not prevent the write.

**Expected / actual:** Unsafe authenticated requests independently validate CSRF protection. Actual code relies on cookie behavior/CORS. Default `SameSite=Lax` normally prevents unrelated-site POSTs from carrying cookies, so the probe does **not** establish that browser exploit under the default configuration. `SameSite=None`, or an attacker-controlled same-site sibling origin, can satisfy the cookie prerequisite.

**Minimal fix:** Add CSRF tokens and/or strict exact-origin verification for unsafe cookie-authenticated endpoints, including multipart forms and logout. Keep Secure cookies and an appropriate SameSite policy. Do not treat CORS as request authorization.

### SEC-06 — Trusted-proxy mode lets spoofed forwarding headers bypass rate limits

**Severity:** High when enabled behind an unsafe proxy chain. **Exploitability:** Confirmed with `TRUSTED_PROXY=true`; default is false.

**Vulnerable code:** [rate_limit.py](../backend/app/middleware/rate_limit.py), `_client_ip`, lines 42–52; [nginx.conf](../frontend/nginx.conf), line 13.

**Attack/reproduction:** Vary the first `X-Forwarded-For` value on repeated invalid logins. With trusted-proxy mode disabled, attempts six and seven returned **429**. With it enabled, all seven returned **401**, each using a fresh bucket. The supplied Nginx configuration appends to incoming values instead of removing attacker-supplied first entries.

**Expected / actual:** The client identity comes from a verified proxy chain. Actual code trusts the first string whenever a global flag is set. The limiter is also process-local, so multiple workers/instances multiply effective limits.

**Minimal fix:** Restrict backend ingress to known proxies, overwrite incoming forwarding headers at the trusted edge, and resolve only trusted hops. Use shared rate-limit state and account-plus-IP login limits. Verify Uvicorn/proxy behavior in the actual deployment. Do not simply enable the boolean to repair shared-IP throttling.

### SEC-07 — Multipart bodies are parsed before authorization and before effective file limits

**Severity:** High when large requests can reach the API. **Exploitability:** Parsing order confirmed; resource exhaustion was not attempted.

**Vulnerable code:** [admin/products.py](../backend/app/api/admin/products.py), multipart endpoint at line 125 and `_validate_and_upload_image` at line 251; [main.py](../backend/app/main.py), no application-wide streaming body cap.

**Attack/reproduction:** POST an unauthenticated multipart file to the product endpoint. Instrumentation showed a 65,536-byte file was written through the multipart parser **before** the request returned **401**. Parser spooling is not a total file-size limit. For authorized calls, `image.file.read()` loads the entire file before checking the 5 MB application limit.

**Expected / actual:** Rejected requests should not consume unbounded upload resources. Actual authorization does not protect multipart parsing, and the 5 MB check occurs after body consumption. A deployment's ingress cap can mitigate this; for example, an Nginx request-body limit may prevent a large body from reaching the backend. A direct backend path or differently configured ingress needs separate protection.

**Minimal fix:** Enforce a total streaming request-body limit before parsing, configure consistent proxy limits, authenticate before multipart processing where feasible, and read at most `MAX_IMAGE_BYTES + 1` in the handler. Include multipart overhead when setting total limits.

### SEC-08 — Weak local image validation and uploads preceding business validation

**Severity:** Medium. **Exploitability:** Confirmed local validation/order-of-operations gaps; requires admin authorization or an applicable CSRF path. Arbitrary provider upload/RCE was not established.

**Vulnerable code:** [admin/products.py](../backend/app/api/admin/products.py), upload at line 152 before variants parsing at line 160, `_looks_like_image` at line 243, and upload helper.

**Attack/reproduction:** Local checks accepted `RIFFxxxxWAVEjunk` as image-like, and accepted a bare JPEG prefix. A mocked-provider probe with malformed variants `[{}]` called the uploader before returning **500**. A real image with invalid product data can therefore be uploaded before the database operation fails, without compensating asset cleanup.

**Expected / actual:** Validate product data and image content before external side effects. Actual validation checks only short prefixes/MIME claims and creates the remote asset first. Cloudinary may independently reject malformed files; the mocked result is not proof that it accepts arbitrary content. A `../../outside.webp` filename did not escape the generated temporary path, and temporary cleanup worked.

**Minimal fix:** Validate all product/variant fields first, decode and verify the intended image format with dimension/pixel bounds, and delete any newly created remote asset when subsequent creation fails. Preserve generated server-side filenames.

### SEC-09 — Inventory restoration is not atomic with order lifecycle changes

**Severity:** Medium. **Exploitability:** Confirmed lifecycle integrity defect; concurrent restoration supported by an isolated stale-session simulation. Requires authorized admin operations; no public admin bypass found.

**Vulnerable code:** [admin/orders.py](../backend/app/api/admin/orders.py), order reads at lines 117 and 197, archive restoration at line 209; [order_service.py](../backend/app/services/order_service.py), `restore_stock`, lines 164–182.

**Attack/reproduction:** Archive a Delivered order: stock increases although the goods have already been delivered. Separately, two sessions can both read `stock_restored=false` before either updates the order; serializing only the variant updates does not refresh the stale order flag. The preceding QA simulation restored twice, producing 11 units where 10 were expected. Archiving an open order also leaves it eligible for later status changes despite released stock.

**Expected / actual:** Restoration occurs once for a valid cancellation/return and remains consistent with status. Actual archive semantics restore delivered stock, and the flag check is not protected by an order lock. Production PostgreSQL concurrency was not exercised.

**Minimal fix:** Lock the order before validating transitions/restoration, or atomically claim the restoration flag in the same transaction. Separate archiving from stock changes, require a valid return workflow for delivered goods, and prevent archived/restored orders from proceeding into fulfillment.

### SEC-10 — Stale admin edits overwrite inventory changed by checkout

**Severity:** Medium. **Exploitability:** Confirmed through the normal admin workflow; requires an admin saving stale data.

**Vulnerable code:** [ProductManagement.tsx](../frontend/src/routes/admin/ProductManagement.tsx), variants initialized around line 67 and submitted around line 111; [product_service.py](../backend/app/services/product_service.py), stock assignment at line 169.

**Attack/reproduction:** Open an admin product form at stock 10. Place a customer order for two units. Save a name-only change in the old form: it submits the old stock with all variants and restores inventory to 10 instead of retaining 8. A buyer can benefit from concurrent routine admin activity; a buyer cannot directly call the protected stock setter.

**Expected / actual:** Metadata edits preserve live inventory. Actual absolute assignment trusts stale client state and loses the intervening decrement.

**Minimal fix:** Omit unchanged stock fields and require a version/precondition for inventory writes. Prefer explicit stock-adjustment operations that record deltas and serialize with checkout.

### SEC-11 — Forced password change accepts the existing password

**Severity:** Medium. **Exploitability:** Confirmed; requires knowing the initial/current password.

**Vulnerable code:** [admin/auth.py](../backend/app/api/admin/auth.py), `change_password`, lines 155–207.

**Attack/reproduction:** Log in as an admin with `must_change_password=true`; protected product access returns **403**. Submit the existing password as both current and new password. The API returns **200**, clears the flag, and product access becomes **200**.

**Expected / actual:** Forced rotation requires a different credential. Actual code validates minimum length but permits retaining the initial password. This is a rotation-policy bypass, not unauthenticated privilege escalation.

**Minimal fix:** Reject a new password that verifies against the existing hash before clearing the flag. Keep Argon2 hashing and existing session-version invalidation.

### SEC-12 — Refresh tokens remain reusable after successful refresh

**Severity:** Medium. **Exploitability:** Confirmed replay behavior, requiring theft of a valid refresh token; no token theft primitive was demonstrated.

**Vulnerable code:** [admin/auth.py](../backend/app/api/admin/auth.py), `refresh_token`, lines 92–142; [auth/jwt.py](../backend/app/auth/jwt.py).

**Attack/reproduction:** Copy a valid refresh token and use it twice. Both requests return **200** and issue access tokens. Refresh does not rotate or invalidate the token, so a thief can continue refreshing for the remaining seven-day validity unless logout/password change revokes its token version.

**Expected / actual:** If session theft resistance is required, refresh-token reuse should be detected. Actual reusable-token design extends the value of a stolen token. This is a hardening gap rather than a signature bypass. Successful logout did invalidate both copied access and refresh tokens in the probe.

**Minimal fix:** Store a hashed refresh token identifier/token family, rotate it on use, and revoke the family on reuse. Preserve current database-backed revocation and HttpOnly/Secure cookies.

### SEC-13 — Failed logout is presented as a completed logout

**Severity:** Medium. **Exploitability:** Confirmed UI/session mismatch when the logout request fails; relevant on shared devices.

**Vulnerable code:** [AdminContext.tsx](../frontend/src/context/AdminContext.tsx), `logout`, lines 59–66; [admin/auth.py](../backend/app/api/admin/auth.py), actual server-side revocation.

**Attack/reproduction:** Interrupt or fail the logout request. The UI clears admin state despite the failure; the still-valid HttpOnly cookies cannot be cleared by that state change. Reloading can restore the authenticated session. The preceding QA frontend probe confirmed local state cleared after a rejected logout.

**Expected / actual:** Report logout success only after server revocation/cookie deletion. Actual error handling makes a failed attempt appear successful.

**Minimal fix:** Surface failed logout and provide a retry; distinguish a hidden local view from a confirmed revoked session. Keep the existing backend invalidation on successful logout.

### SEC-14 — Deployment blueprint retains development CORS origins by default

**Severity:** Medium. **Exploitability:** Conditional configuration risk; arbitrary-origin credential exposure was not confirmed.

**Vulnerable code:** [config.py](../backend/app/config.py), `environment` and `allowed_origins`, lines 87–103; [render.yaml](../frontend/render.yaml), API environment list; [main.py](../backend/app/main.py), credentialed CORS.

**Attack/reproduction:** Use the supplied blueprint without an additional environment override. It does not set `ENVIRONMENT=production`, so localhost development origins remain allowed even when `CORS_ORIGINS` is configured. A page controlled on an allowed local origin can make CORS-authorized calls if browser cookie/site restrictions also permit credentials.

**Expected / actual:** Production allows only the intended application origins. Actual defaults add localhost. Default SameSite=Lax limits cross-site credential use; ordinary untrusted-origin preflight returned **400** in the probe, so there is no demonstrated wildcard/reflected-origin bypass.

**Minimal fix:** Explicitly set `ENVIRONMENT=production` in deployments and validate the effective origin allowlist. Reject insecure production cookie settings during startup; retain exact origins rather than broad patterns.

### SEC-15 — Notification fallback copies customer information into application logs

**Severity:** Medium. **Exploitability:** Confirmed source behavior when SMTP is unconfigured; disclosure to an attacker requires access to logs or their destination.

**Vulnerable code:** [notification_service.py](../backend/app/services/notification_service.py), `_send_email`, lines 22–28; message construction at lines 68–108.

**Attack/reproduction:** Place an order while SMTP host/from is unset. The fallback logs the recipient, subject and entire message body. Customer confirmation contains delivery address and order information; the shop message also contains name, phone and email when configured.

**Expected / actual:** Routine operational logs minimize customer data. Actual INFO logs become another customer-data store, potentially retained or accessible more broadly than the order database. The order ID in those logs also enables SEC-02.

**Minimal fix:** Log a delivery outcome, internal correlation reference and template name, without message bodies or customer contact/address fields. Apply appropriate access and retention to existing logs.

### SEC-16 — Error responses expose stock counts and provider diagnostics

**Severity:** Low. **Exploitability:** Exact stock disclosure confirmed publicly; provider diagnostic disclosure requires reaching the protected upload flow and triggering a provider exception.

**Vulnerable code:** [cart.py](../backend/app/api/cart.py), stock error around line 162; [order_service.py](../backend/app/services/order_service.py), line 122; [admin/products.py](../backend/app/api/admin/products.py), line 365.

**Attack/reproduction:** Request more stock than available. A probe returned `Available: 19`, despite public product responses using availability indicators. Upload errors interpolate the external exception directly into the API message, bypassing the generic global error response.

**Expected / actual:** Public errors disclose only intended availability information; provider diagnostics remain server-side. Actual errors reveal exact stock and may reveal upstream configuration details. No secret-bearing provider exception was observed, so secret leakage through this path is not claimed.

**Minimal fix:** Use generic insufficient-stock and upload-failed messages with a correlation ID; retain redacted diagnostic detail in restricted logs.

### SEC-17 — Dependency advisories require updates, but installed version is not proof of reachability

**Severity:** High for affected advisories; application-specific exploitability varies as below. **Exploitability:** Affected locked/installed versions confirmed; no advisory exploit through the current public application was demonstrated.

**Vulnerable locations:** [package-lock.json](../frontend/package-lock.json), [package.json](../frontend/package.json), [uv.lock](../backend/uv.lock), and the dependency call sites described below.

`npm audit --json --package-lock-only --ignore-scripts` reported **14 affected package entries: 12 High and 2 Moderate**, including transitive propagation. This is not a count of 14 independent vulnerabilities. An OSV query of **76 locked PyPI packages** found **five distinct advisories across three packages**, after deduplicating advisory aliases. Installed versions of the relevant Python packages were also checked.

| Package / severity | Attack scenario and current reachability | Minimal fix / authoritative advisory |
| --- | --- | --- |
| `react-router` / `react-router-dom` 6.30.6; Moderate | Open redirect through attacker-controlled Link/navigation destinations, plus an SSR hydration issue. This app uses client-side BrowserRouter/createRoot, not SSR hydration, and reviewed navigation targets are fixed or application-prefixed identifiers. Neither vulnerable input path was demonstrated. | Migrate to a compatible patched release; these advisories identify 7.18.0 as fixed. [Open redirect](https://github.com/remix-run/react-router/security/advisories/GHSA-wrjc-x8rr-h8h6), [SSR hydration](https://github.com/remix-run/react-router/security/advisories/GHSA-337j-9hxr-rhxg). |
| `brace-expansion`, including 2.1.4; High/Moderate | Deeply nested or specially constructed patterns can exhaust parsing resources. Present through frontend development/build tooling; no storefront request-to-pattern path found. | Resolve to patched releases in each installed major branch, including 2.1.7+ / 1.1.21+ for the reviewed advisory set, then re-audit the complete tree. [Quadratic parsing](https://github.com/advisories/GHSA-q2hr-2g5m-vwhr), [nested recursion](https://github.com/advisories/GHSA-qhr7-859c-m2p7), [comma parser](https://github.com/advisories/GHSA-6j4f-fj2g-mc7p). |
| `braces` 3.0.3; High | Attacker-controlled deeply nested glob patterns cause stack exhaustion. This is a build/tooling dependency here; no request-controlled runtime pattern evaluation found. | The reviewed advisory lists no patched version. Upgrade/replace the parent toolchain to eliminate the affected dependency where possible and constrain untrusted build patterns. [Advisory](https://github.com/advisories/GHSA-vfj7-8cjw-p6xm). |
| `cryptography` 49.0.0; Moderate | RSA PKCS#7 EnvelopedData decryption oracle. This app uses Fernet and HS256, with no PKCS#7 decryption endpoint found. | Upgrade to 50.0.0+ subject to compatibility testing. [Maintainer advisory](https://github.com/pyca/cryptography/security/advisories/GHSA-g6cj-pr64-35w5). |
| `ecdsa` 0.19.2; High | Minerva timing attack against affected EC operations. The application signs JWTs with HS256, not ECDSA, so the vulnerable operation was not found on the application path. | The maintainer lists no planned fix. Remove the unused dependency through an appropriate JWT dependency/backend choice where practical, and keep the algorithm pinned. [Maintainer advisory](https://github.com/tlsfuzzer/python-ecdsa/security/advisories/GHSA-wj6h-64fc-37mp). |
| `urllib3` 2.7.0; High/Moderate | Three advisories concern HTTPS proxy TLS configuration, chunked-deflate streaming and unbounded chunk-size lines. Cloudinary uses this package, but the inspected call uses a configured provider, default response preloading, and no configured API proxy or attacker-selected URL. Relevant malicious-proxy/upstream/streaming prerequisites were not demonstrated. | Upgrade to 2.8.0+ and verify Cloudinary compatibility. [Proxy TLS](https://github.com/urllib3/urllib3/security/advisories/GHSA-8988-9cw3-xx77), [deflate stream](https://github.com/urllib3/urllib3/security/advisories/GHSA-gh4c-6fx4-qh6g), [chunk-size lines](https://github.com/urllib3/urllib3/security/advisories/GHSA-vxq7-64xx-v4gw). |

**Expected / actual:** Resolve known advisories and verify exploit prerequisites. Actual dependency trees contain affected versions, but several vulnerable features are unused. Avoid interpreting a scanner severity as demonstrated remote compromise. Do not run forced major dependency upgrades without compatibility checks.

**Minimal fix:** Apply the package-specific updates/removals in the table, test compatibility, and repeat both dependency audits against the final resolved deployment set.

### SEC-18 — Production Python build does not consume the audited lockfile

**Severity:** Medium. **Exploitability:** Confirmed reproducibility/supply-chain control gap; no compromised package or deployment was demonstrated.

**Vulnerable code:** [Dockerfile](../backend/Dockerfile), `pip install -r requirements.txt`; [requirements.txt](../backend/requirements.txt), broad version ranges; [uv.lock](../backend/uv.lock).

**Attack/reproduction:** Build the backend image later against the package index. Its broad requirements can resolve differently from the reviewed lockfile/local environment, including a newly vulnerable or compromised compatible release. The current audit therefore cannot attest to the versions in an uninspected deployed image.

**Expected / actual:** The deployment installs the exact reviewed dependency set. Actual image builds independently resolve package versions.

**Minimal fix:** Build from a maintained frozen lock or fully pinned, hash-verified export; audit that resolved set and the final image. Update the lock intentionally when applying SEC-17 fixes.

## Requested checks with no demonstrated exploit

| Category | Result and limits |
| --- | --- |
| Authentication bypass / admin exposure | Reviewed admin handlers use backend authorization. Fourteen sampled anonymous admin reads/mutations returned 401. Public route names and OpenAPI documentation do not themselves bypass authorization. No customer signup/login/reset/profile system exists to test. |
| Privilege escalation / mass assignment | Direct order fields attempting `status=Delivered`, `is_archived=true`, `stock_restored=true`, a forged payment method and forged totals did not override server values. Review `is_approved=true` did not auto-publish a review. All admins currently share one role; no lower-privilege admin boundary is implemented. |
| SQL / NoSQL injection | SQLModel queries use parameterized expressions. A SQL-literal username returned 401 and an injection-shaped order ID returned 404. No NoSQL datastore/query interface was found. This is not an exhaustive payload proof for every future query. |
| XSS | Reviewed customer reviews, contact messages and product text render through escaped React JSX. No application raw-HTML/eval sink accepting those fields was found. Upload validation weaknesses are not proof of executable browser content. No full browser XSS fuzz campaign was run. |
| SSRF | No user-controlled remote-fetch URL was found. Cloudinary receives a generated local temporary path; SMTP/provider destinations come from configuration. Dependency proxy advisories do not establish an application SSRF endpoint. |
| Path traversal | Client upload filenames are not used as destination paths. The traversal-shaped filename probe stayed in a generated temporary file and cleanup succeeded. No public arbitrary-file read/write route was identified. |
| Password storage / JWT forgery | Passwords use Argon2. HS256 is explicitly allowed, token type and expiry are checked, and token version is checked against the database. Unsigned, wrong-key and wrong-type tokens failed. Historical secret exposure still requires deployment verification under SEC-01. |
| Session revocation | Replaying both old tokens after successful logout returned 401. Separate issues remain for refresh reuse and failed frontend logout. Secure and HttpOnly defaults are present; local HTTP development configuration alone does not demonstrate a production cookie vulnerability. |
| Price / payment manipulation | Submitted zero totals, line prices and forged names were ignored; the probe retained the database price and COD status. Negative/zero/over-50 single-line quantities returned 422. Duplicate lines still bypass aggregate limits. There is no online payment gateway, capture/refund API or webhook to exploit in this codebase. |
| Coupons / refunds | No coupon, discount-code or electronic refund implementation was found. Coupon abuse and gateway refund authorization are not applicable to the current implementation. Order cancellation/restoration remains covered above. |
| Cart encryption | Invalid ciphertext produced an empty cart, not attacker-controlled values. Fernet authentication prevents direct content forgery without its key. It does not make an old cart authoritative for availability or prevent replayed checkout requests. |
| CORS | An unrelated-origin preflight was rejected. The concrete risk is retained development origins and configuration-dependent cookie behavior, not arbitrary origin reflection. |
| Generic errors | The global exception handler uses a correlation reference instead of a traceback in the response. Explicit upload error messages and stock errors have the separate disclosures in SEC-16. |

## Remediation order

1. Rotate the historically exposed Cloudinary credential and check deployed secret reuse.
2. Protect order PII and constrain/verify anonymous inventory allocation.
3. Add CSRF validation, enforce upload limits before parsing, and verify the trusted proxy/rate-limit configuration.
4. Correct archived-product checkout, stock restoration and stale stock edits; test transaction behavior against PostgreSQL.
5. Correct password rotation/logout behavior, reduce sensitive logs and error detail, and harden refresh sessions.
6. Update affected dependencies with compatibility checks and make deployment consume the audited lockfile.

These are recommendations only. No fixes, rotations, provider requests, deployments or application edits were performed.
