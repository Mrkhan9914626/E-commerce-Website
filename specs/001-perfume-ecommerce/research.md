# Research: Al-Noor Perfumes E-Commerce

**Branch**: `001-perfume-ecommerce` | **Date**: 2026-07-22
**Spec**: [spec.md](spec.md)

## Decisions & Rationale

### 1. Guest Session Tracking

**Decision**: Guest session token stored in HTTP-only cookie, validated server-side on order placement.

**Rationale**: Since there are no customer accounts, the only way to associate orders with anonymous users is via a session identifier. HTTP-only cookies prevent XSS token theft. No server-side session store needed — the cookie itself carries the session ID, and orders reference this ID for lookup.

**Alternatives considered**:
- Server-side Redis session store — added infrastructure dependency without significant benefit for a guest-only store
- Client-side UUID in localStorage — vulnerable to XSS, cannot be validated server-side

### 2. Cart Storage Strategy

**Decision**: Cart stored in encrypted browser cookies.

**Rationale**: Cookie-based cart eliminates the need for a Redis dependency. The cart data is serialized as JSON, encrypted, and stored in a single HTTP-only cookie. This keeps the cart alive as long as the browser cookie persists — no server-side session management needed. For a guest-only store with short shopping sessions, this is simpler and cheaper than a server-side cart.

**Alternatives considered**:
- Server-side Redis cart — requires Redis infrastructure; over-engineering for v1
- Browser localStorage — not sent with HTTP requests; would require separate API calls to sync cart
- PostgreSQL cart table — durable but slower for high-frequency add/remove operations

### 3. Email Confirmation

**Decision**: No automated email in v1. Order confirmations are handled manually by the admin.

**Rationale**: Eliminates the need for SMTP configuration, email templates, and background task infrastructure in v1. The admin can contact customers via phone or their own email tool. Automated email can be added in a future iteration.

**Alternatives considered**:
- SMTP integration with SendGrid — requires API key, email template management, and background task queue
- Mailhog for dev + SMTP for prod — unnecessary complexity for manual workflow

### 4. Image Storage

**Decision**: Cloudinary for product image hosting, configured via environment variables.

**Rationale**: Cloudinary provides image hosting, automatic CDN delivery, on-the-fly resizing, and format optimization out of the box — no need to build image processing pipelines. The Python SDK (`cloudinary`) is well-maintained and integrates easily with FastAPI.

**Alternatives considered**:
- S3-compatible storage (MinIO dev + AWS S3 prod) — requires separate image processing/resizing setup
- Local filesystem — doesn't scale, lost on redeploy
- Direct upload to CDN — skips server validation

### 5. Order ID Generation

**Decision**: NanoID with custom alphabet (uppercase alphanumeric, no ambiguous chars: `23456789ABCDEFGHJKLMNPQRSTUVWXYZ`), 8 characters, prefixed with `ANP-`. Example: `ANP-7X3K2F9R`.

**Rationale**: NanoID is URL-safe, collision-resistant for the expected scale (< 1M orders), and the custom alphabet eliminates user typing errors (no 0/O, 1/I/L confusion). The `ANP-` prefix makes Order IDs instantly recognizable as belonging to Al-Noor Perfumes.

**Alternatives considered**:
- Sequential numeric (1001, 1002) — predictable, allows order enumeration by competitors
- UUID — too long for manual entry (36 chars)
- ULID — good but the 26-char length is excessive for order lookup

### 6. Frontend State Management

**Decision**: React Context + custom hooks for cart/checkout state. No external state library for v1.

**Rationale**: The app has straightforward state needs — cart items, current page, and admin auth tokens. React Context handles this at zero dependency cost. Redux or Zustand would be over-engineering for v1.

**Alternatives considered**:
- Zustand — lightweight, but unnecessary for current scope
- Redux Toolkit — too much boilerplate for a 10-page site

### 7. Project Structure

**Decision**: Monorepo with explicit `backend/` and `frontend/` directories under the repository root.

**Rationale**: The constitution specifies a FastAPI backend + React frontend. A monorepo keeps both in sync during development, enables shared type definitions, and simplifies CI/CD. Separate directories prevent framework config collisions.

**Alternatives considered**:
- Single project with embedded frontend — harder to scale and deploy independently
- Separate repositories — adds coordination overhead unwarranted for a small team

### 8. Admin Auth Flow

**Decision**: JWT access token (15 min) + refresh token (7 days). Tokens transmitted via HTTP-only cookies. Admin credentials seeded via Alembic migration with forced password change on first login.

**Rationale**: Short-lived access tokens limit blast radius if stolen. HTTP-only cookies prevent XSS token theft. Refresh tokens enable "remember me" for admin sessions without exposing long-lived secrets to JS. Seed migration ensures the first admin can log in immediately after setup.

**Alternatives considered**:
- Session-only auth (no JWT) — simpler but less scalable if admin dashboard is ever separated from API
- API keys — less secure, harder to rotate
