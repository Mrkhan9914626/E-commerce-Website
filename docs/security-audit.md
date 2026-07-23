# Pre-Deployment Security Audit

**Date**: 2026-07-22  
**Project**: Al-Noor Perfumes E-Commerce  
**Audit Type**: Pre-deployment security review

---

## 1. Dependency Vulnerability Scan

### Backend (Python)

| Tool | Command | Status |
|------|---------|--------|
| pip-audit | `pip-audit` | ⏳ Run before deploy |
| Safety | `safety check` | ⏳ Run before deploy |

**Key dependencies to monitor**:
- `fastapi[standard]` — keep ≥0.115.0
- `python-jose[cryptography]` — keep ≥3.3.0 (JWT library)
- `cryptography` — keep ≥43.0.0 (Fernet cart encryption)
- `pwdlib[argon2]` — keep ≥0.2.0 (password hashing)

### Frontend (npm)

| Tool | Command | Status |
|------|---------|--------|
| npm audit | `npm audit` | ⏳ Run after `npm install` |
| Snyk | `snyk test` | Optional |

---

## 2. OWASP Top 10 Checklist

| # | Category | Status | Notes |
|---|----------|--------|-------|
| A01 | Broken Access Control | ✅ | Admin endpoints require JWT auth via `AdminDep`; public endpoints are read-only for products |
| A02 | Cryptographic Failures | ✅ | Passwords hashed with Argon2 (pwdlib); cart encrypted with Fernet; JWT signed with HS256 |
| A03 | Injection | ✅ | SQLModel parameterized queries; no raw SQL |
| A04 | Insecure Design | ✅ | Rate limiting on login (5/min) and API (60/min); no customer accounts to enumerate |
| A05 | Security Misconfiguration | ⚠️ | CORS allows `localhost` origins — restrict in production |
| A06 | Vulnerable Components | ⏳ | Run `pip-audit` and `npm audit` pre-deploy |
| A07 | Auth Failures | ✅ | Dual-token JWT (15min access + 7d refresh); HTTP-only cookies; bcrypt replaced with Argon2 |
| A08 | Data Integrity Failures | ✅ | Order status transitions validated server-side; stock decremented atomically at order placement |
| A09 | Logging & Monitoring | ⚠️ | Add structured logging (e.g., structlog) before production |
| A10 | SSRF | ✅ | Cloudinary URLs are controlled — no user-supplied URLs fetched server-side |

---

## 3. Admin Auth Penetration Review

### Token Security
- [x] Access tokens expire after 15 minutes
- [x] Refresh tokens expire after 7 days
- [x] Tokens stored in HTTP-only cookies (not accessible via JavaScript)
- [x] Cookies use `SameSite=Lax` to prevent CSRF
- [x] Tokens signed with HS256 using a configurable secret

### Weaknesses Found
| Issue | Severity | Fix |
|-------|----------|-----|
| `secure=False` on cookies | Medium | Set `secure=True` when deploying over HTTPS |
| No refresh token rotation | Low | New login doesn't invalidate old refresh token |
| Single admin user | Low | Acceptable for v1 — documented constraint |
| No account lockout | Medium | Rate limiting on login (5 req/min) mitigates brute force |

### Recommendations
1. **Enable HTTPS** — Set `secure=True` on all cookies in production
2. **Rotate refresh tokens** — Issue a new refresh token on each refresh and invalidate the old one
3. **Add account lockout** — After 5 failed login attempts, lock for 15 minutes
4. **Use environment-specific secrets** — `JWT_SECRET` must be a strong random value in production

---

## 4. API Endpoint Security Review

| Endpoint | Auth | Rate Limit | Notes |
|----------|------|-----------|-------|
| `GET /api/products` | Public | 60/min | Read-only |
| `GET /api/products/{id}` | Public | 60/min | Read-only |
| `GET /api/cart` | Public | 60/min | Cookie-based |
| `POST /api/cart` | Public | 60/min | Validates stock |
| `PATCH /api/cart/items/{id}` | Public | 60/min | Cookie-based |
| `DELETE /api/cart/items/{id}` | Public | 60/min | Cookie-based |
| `POST /api/orders` | Public | 60/min | Decrements stock |
| `GET /api/orders/lookup/{id}` | Public | 60/min | By display ID only |
| `POST /api/admin/login` | Public | 5/min | Brute force protection |
| `POST /api/admin/refresh` | Public | 30/min | Token refresh |
| `POST /api/admin/logout` | Public | 30/min | Clears cookies |
| `GET /api/admin/me` | JWT | 30/min | Admin profile |
| `POST /api/admin/products` | JWT | 30/min | Image upload |
| `PUT /api/admin/products/{id}` | JWT | 30/min | Full update |
| `DELETE /api/admin/products/{id}` | JWT | 30/min | Cascade delete |
| `GET /api/admin/orders` | JWT | 30/min | Order listing |
| `GET /api/admin/orders/{id}` | JWT | 30/min | Order detail |
| `PATCH /api/admin/orders/{id}` | JWT | 30/min | Status update |

---

## 5. Environment Variables Checklist

| Variable | Required | Production Value |
|----------|----------|-----------------|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `JWT_SECRET` | ✅ | `openssl rand -hex 32` output |
| `CLOUDINARY_CLOUD_NAME` | ✅ | Cloudinary account cloud name |
| `CLOUDINARY_API_KEY` | ✅ | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | ✅ | Cloudinary API secret |
| `BASE_URL` | ✅ | Production frontend URL |
| `CART_ENCRYPTION_KEY` | ⚠️ | Optional — falls back to derived key from JWT_SECRET |

---

## Sign-off

| Role | Name | Date |
|------|------|------|
| Developer | | |
| Security Reviewer | | |

*Run `pip-audit` and `npm audit` before production deployment.*
