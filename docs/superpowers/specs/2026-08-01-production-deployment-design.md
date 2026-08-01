# Production Deployment Design — Al-Noor Perfumes E-Commerce

**Date:** 2026-08-01
**Status:** Approved (2026-08-01)
**Project:** Al-Noor Perfumes E-Commerce (FastAPI + React/Vite + PostgreSQL)

---

## 1. Goal

Deploy the Al-Noor Perfumes e-commerce site to production for a **real small business store** in Pakistan, with **zero-command deployment** (Git push → live), minimal server management, and predictable low cost.

## 2. Constraints & Requirements

| Constraint | Value |
|---|---|
| Budget | ~$7/month + ~$11/year (real store, reliability over savings) |
| Scale | Small business — tens of visitors/day, several orders/day |
| Region | Customers in Pakistan / South Asia |
| Management comfort | Prefers fully managed / zero-command |
| Payment | Mastercard (international) available |
| Domain | No custom domain yet — will buy `alnoorperfumes.com` (verified AVAILABLE) |

## 3. Architecture Decision

**Chosen: Render (all-in-one) + Neon free Postgres**

```
[Customers in Pakistan]
        │ HTTPS
        ▼
┌─────────────────────────────┐
│  Render Static Site (free)  │  ── serves React SPA (built `frontend/dist`)
│  alnoorperfumes.com         │     custom domain + SSL
│  ├── / → SPA                 │
│  └── /api/* → proxy to API   │
└─────────────────────────────┘
        │
        ▼
┌─────────────────────────────┐
│  Render Web Service (~$7)    │  ── FastAPI (uvicorn), always-on
│  /api/*                      │     env vars via dashboard
└─────────────────────────────┘
        │
        ▼
┌─────────────────────────────┐
│  Neon Postgres (free)        │  ── managed, auto-suspend after 5 min idle
└─────────────────────────────┘
        │
        ▼
┌─────────────────────────────┐
│  Cloudinary (external)       │  ── product image uploads/CDN (already used)
└─────────────────────────────┘
```

### Why this combination

- **Render static site is permanently $0** (verified 2026) and includes custom domains + HTTPS.
- **Render web service paid (~$7/mo Starter)** keeps the FastAPI API always-on — the free tier would spin down after 15 min with 30–50 s cold boots (unacceptable for a real store).
- **Neon free Postgres ($0)** — 0.5 GB storage, 100 compute-hours/mo, auto-suspend after 5 min idle. Catalog + orders data is tiny (10–50 MB); images live on Cloudinary. The 300–500 ms cold start after idle is acceptable for a small store and saves ~$7/mo vs Render's managed Postgres.
- **One dashboard (Render)** for API + static site + domain + logs keeps management to a minimum.

### Rejected alternatives

| Alternative | Why rejected |
|---|---|
| VPS (DigitalOcean, Vultr) | Full server management (OS, updates, DB, backups) — against "zero-command" requirement |
| Railway | Good, but no free tier; Render's permanent free static tier + same managed model wins on cost/simplicity |
| DigitalOcean App Platform | Bangalore region is closer, but App Platform costs more (~$20–25/mo) and is less polished for this stack |
| Cloudflare Pages frontend | Better CDN latency for Pakistan, but splits management across two dashboards; Render all-in-one wins for simplicity |

## 4. Component Details

### 4.1 Domain — Porkbun, `alnoorperfumes.com`

- **Registrar:** Porkbun (best price ~$11/yr, free WHOIS privacy, Mastercard accepted).
- **Name:** `alnoorperfumes.com` — verified AVAILABLE via Verisign RDAP (404 = unregistered).
- **Renewal warning:** intro ~$11/yr, renewal typically ~$15–18/yr — normal for `.com`.
- **DNS:** Porkbun DNS → CNAME `alnoorperfumes.com` → Render static site hostname (e.g. `alnoor-perfumes.onrender.com`), plus `api.` subdomain CNAME → Render web service hostname (e.g. `alnoor-api.onrender.com`).
- **Ownership:** Register in the business owner's name; keep Porkbun account credentials safe (2FA on).

### 4.2 Frontend — Render Static Site (free)

- **Build:** `npm ci && npm run build` → outputs `frontend/dist` (Vite SPA).
- **Root directory:** `frontend` (so Render picks up `frontend/package.json`).
- **Env:** none needed — the SPA uses relative `/api` paths (`frontend/src/services/api.ts:1`).
- **Domain:** `alnoorperfumes.com` + HTTPS (automatic via Render).
- **Caching:** Render serves static assets; add `Cache-Control` headers for hashed assets via a `render.yaml` (optional, see §7).

### 4.3 Backend — Render Web Service (paid, ~$7/mo)

- **Build:** `pip install -r requirements` (or use `uv`/`pyproject.toml`) — **must run alembic migrations** as part of startup or a one-off command.
- **Start command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT` (Render injects `$PORT`).
- **Always-on:** Starter (~$7/mo) — no spin-down.
- **Routing:** Render's platform proxies `/api/*` from the static site to this service via the `api.` subdomain (or a `render.yaml` proxy rule). Because the SPA hardcodes relative `/api` paths and uses `credentials: 'include'` (cookie-based auth), the production setup MUST route `/api/*` from the same origin as the SPA (`alnoorperfumes.com`) to the API — either via the static site's proxy rules or a reverse proxy — so cookies work without CORS complications. The `BASE_URL` env var is then `https://alnoorperfumes.com`.

#### Environment variables (set in Render dashboard, all required)

| Variable | Production value |
|---|---|
| `DATABASE_URL` | Neon connection string (`postgresql://...@...neon.tech/...?sslmode=require`) |
| `CLOUDINARY_CLOUD_NAME` | existing `alnoor` cloud (from current `.env`) |
| `CLOUDINARY_API_KEY` | existing key |
| `CLOUDINARY_API_SECRET` | existing secret — **regenerate a fresh secret in Cloudinary console** for production |
| `JWT_SECRET` | **generate a fresh random secret** (e.g. `openssl rand -hex 64`) — never reuse the committed `.env.example` value |
| `JWT_ACCESS_TOKEN_EXPIRE_MINUTES` | `15` |
| `JWT_REFRESH_TOKEN_EXPIRE_DAYS` | `7` |
| `BASE_URL` | `https://alnoorperfumes.com` |
| `CART_ENCRYPTION_KEY` | **generate a fresh random key** (32+ bytes) — enables cart encryption; currently blank in `.env.example` |

### 4.4 Database — Neon Postgres (free)

- **Project:** `alnoor-perfumes` — create a branch `main` (production).
- **Connection:** copy the pooled connection string into `DATABASE_URL` with `sslmode=require`.
- **Migration:** run `alembic upgrade head` (4 migrations currently) on deploy.
- **Backups:** Neon free gives 6-hour point-in-time recovery — enough for a small store; note it is NOT a full backup solution.
- **Idle behavior:** auto-suspend after 5 min idle → ~300–500 ms cold start on first request; acceptable.

### 4.5 Secrets hygiene

- Do NOT commit `.env` files (already in `.gitignore`).
- Do NOT reuse the JWT secret or Cloudinary secret from `.env.example` (those are committed in the repo — treat as compromised).
- Render dashboard "Environment" section stores secrets — not in the repo.

## 5. Data Flow

1. Customer loads `https://alnoorperfumes.com` → Render static site serves the built SPA.
2. SPA calls `/api/products`, `/api/cart`, `/api/orders`, `/api/reviews`, `/api/contact`, `/api/admin/*` → Render proxies `/api/*` to the FastAPI web service.
3. FastAPI validates/processes → reads/writes Postgres (Neon) → returns JSON.
4. Admin image uploads → FastAPI → Cloudinary (URLs stored in DB).
5. Orders → stored in DB; store owner manages via `/admin` dashboard (and WhatsApp for order contact).

## 6. Error Handling & Operations

- **Cold starts:** Neon DB wakes in ~300–500 ms; the API returns normally after. The static site never sleeps.
- **API crash:** Render auto-restarts the web service; logs visible in dashboard.
- **Deploy failure:** Git push triggers build; if build fails, Render keeps the previous version live.
- **Rollback:** Render supports one-click redeploy of previous version.
- **Monitoring:** Render logs + health endpoint (`/health` exists at `backend/app/main.py:76`); add a free uptime check (e.g. UptimeRobot, optional).
- **Rate limiting:** already in the app (`RateLimitMiddleware`) — no action needed.

## 7. Optional / Out of Scope (explicitly deferred)

- `render.yaml` blueprint for reproducible deploys (can be added later; dashboard setup is fine for launch).
- Cloudflare front CDN for lower Pakistan latency (deferred — Render all-in-one wins on simplicity now).
- Custom error pages, analytics, email/SMTP notifications for new orders (future).
- Database backup automation beyond Neon's PITR (future — evaluate if store grows).

## 8. Cost Summary

| Item | Provider | Cost |
|---|---|---|
| Domain `alnoorperfumes.com` | Porkbun | ~$11/yr |
| Static frontend | Render (free) | $0 |
| FastAPI web service (always-on) | Render Starter | ~$7/mo |
| PostgreSQL | Neon free | $0 |
| **Total** | | **~$7/mo + ~$11/yr** (~$95/yr) |

## 9. Success Criteria

- [ ] `alnoorperfumes.com` serves the store over HTTPS
- [ ] `/api/*` requests reach FastAPI and return live data from Neon Postgres
- [ ] Product images load from Cloudinary
- [ ] Admin login + dashboard work
- [ ] Order placement persists to DB
- [ ] Git push to `main` auto-deploys both frontend and backend
- [ ] Fresh production secrets in place (no `.env.example` values reused)
