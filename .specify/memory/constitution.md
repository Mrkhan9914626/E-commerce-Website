<!--
  Sync Impact Report
  ==================
  Version change: 1.3.0 → 1.3.1 (removed Redis dependency — cookie-based cart + slowapi rate limiting)
  Modified sections:
    - Technology Stack & Architecture — Caching line updated: Redis removed (not needed for v1)
  Added sections: N/A
  Removed sections: N/A
  Templates requiring updates: ✅ plan-template.md (no changes needed)
                              ✅ spec-template.md (no changes needed)
                              ✅ tasks-template.md (no changes needed)
  Follow-up TODOs: None
-->

# Perfume Shop E-commerce Constitution

## Core Principles

### I. Spec-Driven Development (SDD) — NON-NEGOTIABLE
Every feature MUST begin with a specification before any code is written.
- The specification MUST define clear user stories with acceptance criteria.
- A technical plan MUST be produced and reviewed before implementation begins.
- Implementation MUST NOT start until the spec and plan are approved.
- Prompt History Records (PHRs) MUST be created for every user interaction.
- Architectural Decision Records (ADRs) MUST be created when architecturally
  significant decisions are made (with user consent).
- **Rationale**: SDD ensures every feature solves a validated problem; it prevents
  wasted effort on assumptions and keeps the team aligned on scope and quality.

### II. Test-First Discipline (Red-Green-Refactor)
All code MUST follow the Red-Green-Refactor cycle.
- Tests MUST be written BEFORE implementation code.
- Tests MUST fail (Red) before implementation begins.
- Implementation MUST make the tests pass (Green).
- Refactoring MUST only happen after tests pass and MUST keep them passing.
- Contract tests are REQUIRED for every API endpoint.
- Integration tests are REQUIRED for all checkout and order workflows.
- Unit tests are REQUIRED for all business logic (pricing, discounts, inventory).
- **Rationale**: Test-first guarantees that every line of code is testable by design
  and that regressions are caught immediately in a domain where pricing errors
  and inventory bugs directly impact revenue and customer trust.

### III. API-First & Contract Design
All frontend-backend communication MUST be driven by API contracts designed first.
- API contracts (request/response schemas, error codes) MUST be defined in the
  plan phase before any frontend or backend implementation.
- RESTful conventions MUST be followed for all endpoints.
- OpenAPI/Swagger documentation MUST be auto-generated from code.
- All API responses MUST include consistent error structures.
- Pagination, filtering, and sorting MUST follow a uniform pattern across
  list endpoints.
- **Rationale**: API-first prevents integration surprises, enables parallel
  frontend/backend development, and produces a self-documenting system.

### IV. E-Commerce Domain Integrity
The domain model MUST accurately reflect e-commerce concepts for a perfume shop.
- Product catalog MUST support: name, brand, description,volume/size variants, price,
  stock quantity, images.
- Inventory tracking MUST be accurate to the individual SKU level.
- Shopping cart MUST persist across sessions (server-side or persistent storage).
- Checkout flow MUST include: cart review, shipping address, and order
  confirmation. Payment processing is FUTURE SCOPE — for v1, orders are
  captured with a "pay later / cash on delivery" or "payment pending" status.
- Order states MUST follow a defined lifecycle: Pending → Confirmed → Processing
  → Shipped → Delivered (with Cancelled and Refunded as terminal states).
- **Out of scope for v1**: Payment processing (Stripe/gateway integration),
  real-time shipping rate calculations, tax calculation automation, **user
  registration and login**, and customer account profiles. Orders in v1 use a
  "payment pending" status and are fulfilled on a manual or pay-on-delivery
  basis. Customers are anonymous — identified only by session/cart ID.


### V. User-Centered Experience & Accessibility
The frontend MUST deliver a polished, accessible shopping experience
for anonymous customers.
- All pages MUST meet WCAG 2.1 AA accessibility standards.
- Product detail pages MUST display: main image, volume options, price and description of the product
- Mobile-first responsive design is REQUIRED.
- Cart and checkout flows MUST be optimised for conversion (minimal clicks,
  clear CTAs, progress indicators).
- Loading, empty, error, and edge-case states MUST be handled for every
  component (skeletons, empty states, error recovery).
- **Rationale**: In a competitive e-commerce market, UX polish and accessibility
  directly drive conversion rates, customer retention, and legal compliance.

### VI. Security & Data Privacy — Admin-Only Authentication
Customer data MUST be protected at every layer. Only admins authenticate;
customers are anonymous.
- All traffic MUST use HTTPS in production.
- Admin passwords MUST be hashed with a strong algorithm (bcrypt/argon2).
- There is NO user registration, login, or account system for customers in v1.
  Customers are identified by a session/cart ID (no PII collected at browse or
  cart stage). An email/name is only collected at checkout for order fulfilment.
- The **only** authentication endpoint is `POST /api/admin/login` which returns
  a JWT for admin operations (product CRUD, order management, inventory).
- Admin JWT MUST be short-lived (15 min access token + refresh token) and
  transmitted via HTTP-only cookies or `Authorization` header.
- Write access to admin endpoints (products, orders, inventory) is restricted to
  authenticated admins only.
- Read-only endpoints (catalog, product details, cart operations) are public.
- Payment processing is FUTURE SCOPE — when integrated, it MUST use a
  PCI-compliant provider (Stripe, etc.); raw card data MUST NEVER touch
  the server. For v1, no card data is collected or stored.
- Customer Personally Identifiable Information (PII — e.g., shipping address)
  MUST be encrypted at rest and collected only at checkout.
- Rate limiting MUST be applied to the admin login endpoint and any public API.
- A security audit MUST be completed before the first production deployment.
- **Rationale**: E-commerce platforms are prime targets for attack. By having
  no user accounts in v1, the customer-facing attack surface is near-zero.
  Admin endpoints are the only protected surface. Payment data never enters
  the system.

## Technology Stack & Architecture

### Backend
- **Language**: Python 3.12+
- **Package Manager**: `uv` (fast Python package installer and resolver)
- **Framework**: FastAPI (async, auto-docs, type-safe)
- **ORM**: SQLModel (built on SQLAlchemy + Pydantic — single-model approach)
- **Migrations**: Alembic via SQLModel (no raw SQLAlchemy metadata)
- **Validation**: Pydantic v2 (built into SQLModel natively)
- **Auth**: Admin-only JWT (access + refresh tokens). No customer auth in v1.
- **Storage**: Cloud object storage for product images (Cloudinary)

### Frontend
- **Framework**: React 18+ with TypeScript
- **Routing**: React Router v6+
- **State Management**: React Context + hooks (or lightweight state library)
- **Styling**: Tailwind CSS + headless UI components
- **HTTP Client**: Axios or fetch with typed API client
- **Forms**: React Hook Form + Zod validation

### Database
- **Primary**: PostgreSQL 15+
- **Caching**: Not required for v1 (cookie-based cart, no server-side session store, slowapi rate limiting)

### Infrastructure
- **Containerisation**: Docker + Docker Compose (local dev)
- **CI/CD**: GitHub Actions (test, lint, build, deploy)
- **Hosting**: cloud VPS or PaaS (platform-agnostic in design)

### Testing
- **Framework**: pytest (backend), Vitest + React Testing Library (frontend)
- **Coverage**: minimum 80% line coverage; 100% for admin auth and
  inventory-critical paths; payment coverage enforced when integrated
  (future scope)

## Development Workflow & Quality Gates

### SDD Flow (Feature Lifecycle)
1. **Spec** — Write feature specification in `specs/<feature-name>/spec.md`
   with user stories, acceptance criteria, and functional requirements.
2. **Plan** — Design architecture in `specs/<feature-name>/plan.md` with
   data models, API contracts, and complexity tracking.
3. **Tasks** — Break into independent, testable tasks in
   `specs/<feature-name>/tasks.md` grouped by user story.
4. **Red** — Write failing tests for the task.
5. **Green** — Implement the minimum code to pass tests.
6. **Refactor** — Clean up while keeping tests green.
7. **Verify** — Run the full test suite and review against spec.
8. **Commit** — Create a PHR and commit with a descriptive message.

### Quality Gates (MUST pass before progression)
- **Gate 1 (Spec Review)**: Spec must define testable acceptance criteria for
  each user story before planning begins.
- **Gate 2 (Plan Review)**: Architecture plan must resolve all unknowns and
  pass constitution compliance check before tasking.
- **Gate 3 (Pre-Implementation)**: All tests are written and fail as expected.
- **Gate 4 (Post-Implementation)**: All tests pass — including contract,
  integration, and unit tests.
- **Gate 5 (Pre-Commit)**: Full test suite green; no lint errors; PHR created.

### Commit Convention
```
<type>: <short description>

- <key detail>
- <key detail>

Co-Authored-By: Claude <noreply@anthropic.com>
```

Types: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `perf`, `security`

Branch naming: `###-<feature-slug>` (padded task number)

## Governance

### Amendment Procedure
1. **Proposal**: Any team member may propose an amendment via a PR to this file.
2. **Review**: The proposed change must be reviewed for consistency with existing
   principles and impact on downstream templates.
3. **Approval**: The amendment requires consensus from the active development team.
4. **Migration**: If the amendment changes development workflow, a transition
   plan MUST accompany the proposal.
5. **Recording**: The change MUST be recorded with version bump, date, and
   rationale in the Sync Impact Report comment at the top of this file.

### Versioning Policy
- **MAJOR**: Backward-incompatible principle removals or redefinitions.
- **MINOR**: New principles or materially expanded guidance added.
- **PATCH**: Clarifications, wording, typo fixes, non-semantic refinements.

### Compliance
- Every plan MUST include a "Constitution Check" section verifying compliance.
- Complexity Tracking (in the plan template) MUST be used when a deviation from
  constitution principles is proposed — the devaaiation must be justified and
  a simpler alternative rejected with rationale.
- The constitution is reviewed at the start of every feature (during `/sp.plan`)
  and amended when project needs evolve.

### Scope
This constitution supersedes all other development practices. All code, tests,
documentation, and infrastructure MUST comply with these principles unless
explicitly exempted via Complexity Tracking.

---

**Version**: 1.3.0 | **Ratified**: 2026-07-17 | **Last Amended**: 2026-07-17
