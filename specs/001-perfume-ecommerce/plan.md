# Implementation Plan: Al-Noor Perfumes E-Commerce

**Branch**: `001-perfume-ecommerce` | **Date**: 2026-07-22 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from Al-Noor Perfumes e-commerce website

## Summary

Build a full-stack e-commerce website for Al-Noor Perfumes, an Arabian-style perfume shop. The site features a product catalog with shared-stock size variants, guest checkout with Cash on Delivery, order tracking via lookup ID, and an admin dashboard for product and order management. The visual identity evokes Middle Eastern luxury with warm tones and gold accents.

**Tech approach**: FastAPI + React monorepo. Guest session token in HTTP-only cookie. Cart stored in encrypted browser cookies. PostgreSQL for order/product data. Cloudinary for image hosting. Admin-only JWT auth (no customer accounts). No automated email — order confirmations handled manually by admin.

## Technical Context

**Language/Version**: Python 3.12+ (backend), TypeScript/React 18+ (frontend)
**Package Manager**: `uv` (Python), npm (frontend)
**Primary Dependencies**: FastAPI, SQLModel, Pydantic v2, Alembic (backend); React Router v6, Tailwind CSS (frontend)
**Storage**: PostgreSQL 15+ (primary data), Cloudinary (product images)
**Testing**: pytest (backend), Vitest + React Testing Library (frontend)
**Target Platform**: Web — modern browsers (Chrome, Firefox, Safari, Edge)
**Project Type**: Web — separate frontend + backend monorepo
**Mobile**: Mobile-first responsive design via Tailwind breakpoints. Single codebase adapts to all screens — no separate mobile site. Touch-friendly interactions with minimum 44px tap targets. Header collapses to hamburger menu on small screens.
**Performance Goals**: Product listing loads in <2s; checkout completes in <3min from browse; order lookup <1s
**Constraints**: No customer accounts; no payment gateway (COD only); single admin user; no automated email — order confirmations sent manually by admin
**Scale/Scope**: Small storefront — single product grid (<200 products), anonymous guests, one admin

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Gate 1: Spec Review
- ✅ **User stories have testable acceptance criteria**: All 5 user stories include Given/When/Then scenarios
- ✅ **Functional requirements are bounded and testable**: FR-001 through FR-017 clearly defined
- ✅ **Success criteria are measurable**: SC-001 through SC-006 include time/performance targets

### Compliance Deviations

| Constitution Principle | Spec Decision | Deviation? | Justification |
|------------------------|---------------|------------|---------------|
| IV: Inventory "accurate to individual SKU level" | Shared stock per product, not per variant | **YES** | The spec explicitly requires shared stock. This simplifies inventory at the cost of per-variant tracking. Acceptable for v1 — all variants of an Oud go out of stock together when the blend runs out, which matches real-world perfume inventory (one batch of fragrance, multiple bottle sizes). |
| IV: "Cart MUST persist across sessions" | Session-only cart (lost on cookie clear/expiry) | **YES** | No customer accounts means no way to restore a cart across devices or cleared cookies. Cart is stored in an encrypted browser cookie — it persists as long as the cookie is valid, but clearing cookies or switching browsers loses it. Acceptable for v1 guest-only flow. |
| V: WCAG 2.1 AA accessibility | Not explicitly addressed in spec | **Partial** | Spec doesn't mention accessibility. However, the constitution requirement stands. Plan will include accessible markup, semantic HTML, keyboard navigation, and screen-reader support as part of frontend development. |
| V: "search, filter, sort" on product listing | Not included — single grid, no search/filter | **YES** | Explicitly excluded by spec for v1. The single grid is intentional to keep v1 scope minimal. Search/filter can be added in a future iteration. |
| IV: Order states "Pending → Confirmed → Processing → Shipped → Delivered" | Spec uses: Placed → Confirmed → Shipped → Delivered | **Minor** | The spec reduces the lifecycle by removing "Processing". This is acceptable since COD orders skip payment processing steps. "Cancelled" added as terminal state. |
| IV: "fragrance notes" in domain model | Not included | **YES** | Simplified intentionally — v1 product model has name, description, image, and variants. Fragrance notes can be added to the description field or as structured data in v2. |

### Post-Design Re-Check

- ✅ Research.md resolves all technical unknowns
- ✅ Data model reflects spec intent (shared stock, no per-variant inventory)
- ✅ API contracts map 1:1 to functional requirements
- ✅ Architecture stays within constitution boundaries (FastAPI, React, PostgreSQL, Cloudinary)
- ✅ Deviations documented and justified above

## Project Structure

### Documentation (this feature)

```text
specs/001-perfume-ecommerce/
├── plan.md              # This file
├── research.md          # Technology decisions and rationale
├── data-model.md        # Entity definitions, relationships, state machine
├── quickstart.md        # Development setup guide
├── contracts/
│   └── openapi.yaml     # Full API contract
└── checklists/
    └── requirements.md  # Spec quality checklist
```

### Source Code (repository root)

```text
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                  # FastAPI application entry
│   ├── config.py                # Environment-based settings
│   ├── db.py                    # Database engine & session
│   ├── models/
│   │   ├── __init__.py
│   │   ├── product.py           # Product, SizeVariant
│   │   ├── cart.py              # Cart, CartLineItem
│   │   ├── order.py             # Order, OrderLineItem
│   │   └── admin.py             # Admin
│   ├── schemas/
│   │   ├── __init__.py
│   │   ├── product.py           # Pydantic request/response schemas
│   │   ├── cart.py
│   │   ├── order.py
│   │   └── admin.py
│   ├── api/
│   │   ├── __init__.py
│   │   ├── products.py          # Public product endpoints
│   │   ├── cart.py              # Cart endpoints
│   │   ├── orders.py            # Order placement & lookup
│   │   └── admin/
│   │       ├── __init__.py
│   │       ├── auth.py          # Admin login/refresh/logout
│   │       ├── products.py      # Admin product CRUD
│   │       └── orders.py        # Admin order management
│   ├── services/
│   │   ├── __init__.py
│   │   ├── product_service.py
│   │   ├── cart_service.py
│   │   ├── order_service.py
│   │   └── (email confirmations done manually by admin)
│   ├── auth/
│   │   ├── __init__.py
│   │   ├── jwt.py               # JWT token creation/validation
│   │   └── dependencies.py      # FastAPI dependency injection
│   ├── storage.py               # Image upload/download (Cloudinary)
│   └── seed.py                  # DB seed script (admin user)
├── alembic/
│   ├── env.py
│   └── versions/                # Migration scripts
├── tests/
│   ├── conftest.py
│   ├── test_api/
│   │   ├── test_products.py
│   │   ├── test_cart.py
│   │   ├── test_orders.py
│   │   └── test_admin.py
│   ├── test_services/
│   └── test_models/
├── alembic.ini
├── pyproject.toml
├── requirements.txt
├── Dockerfile
└── .env.example

frontend/
├── public/
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── routes/
│   │   ├── Home.tsx
│   │   ├── Products.tsx           # Product listing (single grid)
│   │   ├── ProductDetail.tsx
│   │   ├── Cart.tsx
│   │   ├── Checkout.tsx
│   │   ├── OrderConfirmation.tsx
│   │   ├── OrderLookup.tsx
│   │   ├── admin/
│   │   │   ├── Login.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── ProductManagement.tsx
│   │   │   └── OrderManagement.tsx
│   │   └── NotFound.tsx
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── AdminLayout.tsx
│   │   ├── product/
│   │   │   ├── ProductCard.tsx
│   │   │   ├── ProductGrid.tsx
│   │   │   └── SizeVariantSelector.tsx
│   │   ├── cart/
│   │   │   └── CartItem.tsx
│   │   ├── order/
│   │   │   └── OrderStatusBadge.tsx
│   │   └── ui/
│   │       ├── Button.tsx
│   │       ├── Input.tsx
│   │       ├── EmptyState.tsx
│   │       ├── LoadingSpinner.tsx
│   │       └── ErrorMessage.tsx
│   ├── hooks/
│   │   ├── useCart.ts
│   │   └── useAdmin.ts
│   ├── services/
│   │   └── api.ts                 # API client
│   ├── context/
│   │   ├── CartContext.tsx
│   │   └── AdminContext.tsx
│   └── styles/
│       └── index.css              # Tailwind imports + custom theme
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── vite.config.ts
├── Dockerfile
└── .env.example

docker-compose.yml               # PostgreSQL
```

**Structure Decision**: Monorepo with separate `backend/` and `frontend/` directories. This enables independent deployment scaling (frontend on CDN, backend as API servers), parallel development, and shared CI/CD while keeping both in one repo for small-team simplicity.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Shared stock (not per-variant) | Spec explicitly requires shared stock count per product | Per-variant SKU tracking adds unnecessary complexity for bottles filled from the same fragrance batch |
| No customer accounts | Explicit spec requirement — all guests | Customer accounts would add registration, login, password management, and profile pages — out of v1 scope |
| No search/filter | Explicit spec requirement — single product grid | Search/filter is foundational for larger catalogs but unnecessary for a curated shop with <200 products |
| Cookie-based cart | Cart stored in encrypted browser cookies (not server-side Redis) | Server-side cart requires Redis dependency and adds latency. Cookie-based cart is simpler for a guest-only store — no server session store needed, cart persists as long as the browser cookie lives. |
