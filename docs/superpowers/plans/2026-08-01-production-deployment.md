# Production Deployment Implementation Plan — Al-Noor Perfumes

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deploy the Al-Noor Perfumes e-commerce site to production: React SPA on Render (free static site), FastAPI on Render (paid always-on web service), PostgreSQL on Neon (free), custom domain `alnoorperfumes.com` on Porkbun — all via git-push-to-deploy.

**Architecture:** One Git repo, two Render services. The static site serves the built SPA at the apex domain; a rewrite rule sends `/api/*` to the FastAPI service so cookies and CORS behave same-origin. FastAPI talks to Neon Postgres (serverless, auto-suspends after 5 min idle). Secrets live in the Render dashboard env vars, never in the repo.

**Tech Stack:** FastAPI (uvicorn), SQLModel, Alembic, PostgreSQL (Neon), React 18 + Vite 6 + Tailwind, Render, Porkbun DNS.

## Global Constraints

- **Target cost:** ~$7/mo (Render web service) + ~$11/yr (domain). Frontend static site and Neon DB must stay on free tiers.
- **Zero-command:** deploys trigger automatically from git push to the configured branch; no SSH, no CLI deploys.
- **Secrets:** Never reuse committed values. `.env.example` contains a real JWT secret and Cloudinary secret — treat as compromised. All production secrets generated fresh and stored only in Render dashboard env vars (or Neon console for the DB).
- **Always-on API:** the FastAPI web service MUST be on a paid (Starter, ~$7/mo) plan — the free tier spins down after 15 min.
- **Domain:** `alnoorperfumes.com` (verified available). Porkbun registrar, Mastercard payment.
- **Same-origin API routing:** the SPA uses relative `/api` paths (`frontend/src/services/api.ts:1`) with `credentials: 'include'` — production MUST serve `/api/*` from the same origin as the SPA (via Render static-site rewrite rule) so auth cookies work.
- **Backend config** (`backend/app/config.py`) reads env vars `DATABASE_URL`, `CLOUDINARY_*`, `JWT_SECRET`, `JWT_ACCESS_TOKEN_EXPIRE_MINUTES`, `JWT_REFRESH_TOKEN_EXPIRE_DAYS`, `BASE_URL`, `CART_ENCRYPTION_KEY` from a `.env` file or environment.
- **Migrations:** 4 alembic versions exist; `alembic.ini` hardcodes the local DB URL — `backend/alembic/env.py` must read `DATABASE_URL` from the environment (Task 4 changes this).
- **Admin seed:** `backend/app/seed.py` creates `admin` with the password from `ADMIN_INITIAL_PASSWORD` (the API blocks every admin route until it is changed) — run once against the production DB.
- **Node ≥ 20 and Python ≥ 3.12** required in build environments.

---

## Phase 0: Free Demo Deployment (before production)

**Purpose:** Deploy the site on free tiers only ($0) to show a live demo to the client — then upgrade to the paid production setup (domain + Starter instance) afterward.

**Delta from the production plan:**

| Piece | Demo (Phase 0) | Production (later) |
|---|---|---|
| Domain | **Skip** — use `al-noor-frontend.onrender.com` | Buy `alnoorperfumes.com` (Porkbun) + DNS |
| Render web service | **Free tier** (spins down after 15 min idle, 30–50 s cold boot) | **Starter ~$7/mo** (always-on) |
| Render static site | Free (same) | Free (same) |
| Neon Postgres | Free (same) | Free (same) |
| `BASE_URL` | `https://al-noor-frontend.onrender.com` | `https://alnoorperfumes.com` |
| `/api` rewrite rule | **Still required** (same-origin cookies) | Same |
| Credit card needed | **No** | Yes (for Starter) |

**Demo-specific rules:**
- Wake the web service **~1 min before** showing the demo (visit `https://al-noor-api.onrender.com/health` first) — otherwise the client sees a 30–50 s blank page.
- Seed sample products in the admin panel (see Task 7 Step 4) so the store isn't empty on screen.
- All other tasks apply unchanged; production upgrades are called out inline.

---

### Task 1: Buy the domain and set up accounts

**Files:** (no code changes)

**Interfaces:**
- Consumes: nothing
- Produces: Porkbun DNS credentials; Render account; Neon account — used by every later task.

- [ ] **Step 1: Buy the domain**

  1. Go to https://porkbun.com and create an account.
  2. Search `alnoorperfumes.com` — it was verified AVAILABLE (2026-08-01). If someone registered it since, fall back to `alnoorfragrance.com` (also verified available) or `alnoor-perfumes.com` (verified available). Update the domain everywhere this plan says `alnoorperfumes.com`.
  3. Add to cart, enable **WHOIS privacy** (free on Porkbun), pay with your Mastercard.
  4. Do NOT change DNS records yet — they stay on Porkbun defaults until Task 8.
  5. Expected: confirmation email; domain visible under "Domains" in the Porkbun dashboard.

- [ ] **Step 2: Create the Render account**

  1. Go to https://render.com and sign up (GitHub login recommended — needed to connect the repo later).
  2. Confirm the email.
  3. You do NOT need to add a credit card yet (only needed when creating the paid web service in Task 6).
  4. Expected: Render dashboard with a "New +" button.

- [ ] **Step 3: Create the Neon account and database**

  1. Go to https://neon.tech and sign up (Google/GitHub login fine).
  2. Click **Create a project** → name it `alnoor-perfumes`, region **Singapore** (closest Neon region to Pakistan), PostgreSQL 16/17 default.
  3. Expected: a dashboard with a connection string like:
     `postgresql://neondb_owner:XXXXXXXX@ep-xxxxx-xxxx.region.aws.neon.tech/alnoor-perfumes?sslmode=require`
  4. Copy this string into a temporary local file (e.g. `deploy-notes.txt` OUTSIDE the repo, e.g. in your home directory) — you'll need it in Task 6. Mark it clearly as the production DB URL.

- [ ] **Step 4: Confirm the Cloudinary account**

  Log in to https://cloudinary.com and confirm the cloud name from `backend/.env` still exists (`nvyfjfhb`). In the Cloudinary console, **regenerate a new API secret** (Dashboard → Settings → Security → API Key/Secret → "Generate new secret"). Save the new secret to `deploy-notes.txt`. Keep the API key the same.

- [ ] **Step 5: Commit (nothing to commit — accounts only).** Skip the commit for this task; verify accounts exist instead.

---

### Task 2: Push the repo to GitHub

**Files:** (repo hosting)

**Interfaces:**
- Consumes: Task 1 accounts
- Produces: public GitHub repo `al-noor-perfumes` (or your own name) that Render will connect to.

- [ ] **Step 1: Check existing remotes**

Run: `git remote -v`
Expected: empty (or a remote you don't want). If a remote exists, note it — you may push to a new repo instead.

- [ ] **Step 2: Create the GitHub repo**

  Go to https://github.com/new → repo name `al-noor-perfumes` → **Private** (secrets hygiene) → Create.

- [ ] **Step 3: Add the remote and push**

```bash
cd "D:\AGENTIC_ AI\qasim\E-commerce-website"
git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/al-noor-perfumes.git
git branch -M main
git push -u origin main
```

Expected: push succeeds; repo visible on GitHub. (If you prefer `gh` CLI: `gh repo create al-noor-perfumes --private --source=. --push`.)

- [ ] **Step 4: Verify the repo contents**

  In GitHub, confirm `backend/` and `frontend/` are present, and that **no `.env` file** is committed (`.gitignore` covers it — verify `backend/.env` is not in the repo listing).

- [ ] **Step 5: Commit (already committed via push).** Nothing further.

---

### Task 3: Prepare backend build files (requirements + Docker)

**Files:**
- Create: `backend/requirements.txt`
- Create: `backend/Dockerfile`
- Create: `backend/.dockerignore`
- Modify: `backend/app/main.py` (no functional change — see Step 4 for verification only)

**Interfaces:**
- Consumes: pyproject deps (from `backend/pyproject.toml`)
- Produces: `requirements.txt` (pip-installable, used by Render); `Dockerfile` (alternative build); `alembic upgrade head` runnable inside container.

- [ ] **Step 1: Create `backend/requirements.txt`** — pinned to the same majors as `pyproject.toml`:

```
fastapi[standard]>=0.115.0
sqlmodel>=0.0.22
alembic>=1.14.0
psycopg2-binary>=2.9.10
python-jose[cryptography]>=3.3.0
pwdlib[argon2]>=0.2.0
cloudinary>=1.40.0
nanoid>=2.0.0
cryptography>=43.0.0
pydantic[email]>=2.9.0
pydantic-settings>=2.6.0
uvicorn[standard]>=0.30.0
```

- [ ] **Step 2: Create `backend/Dockerfile`**

```dockerfile
FROM python:3.12-slim

WORKDIR /app

# psycopg2-binary needs libpq
RUN apt-get update && apt-get install -y --no-install-recommends libpq-dev \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["sh", "-c", "alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
```

Note: the container runs migrations (`alembic upgrade head`) then starts uvicorn — one less manual step on Render.

- [ ] **Step 3: Create `backend/.dockerignore`**

```
__pycache__/
*.py[cod]
.venv/
venv/
.env
*.log
.pytest_cache/
.mypy_cache/
```

- [ ] **Step 4: Verify locally (optional but recommended)**

```bash
cd "D:\AGENTIC_ AI\qasim\E-commerce-website\backend"
python -c "import fastapi, sqlmodel, alembic, cloudinary, cryptography; print('deps ok')"
```

Expected: `deps ok`. (If your local venv lacks them, skip — Render installs them.)

- [ ] **Step 5: Commit**

```bash
cd "D:\AGENTIC_ AI\qasim\E-commerce-website"
git add backend/requirements.txt backend/Dockerfile backend/.dockerignore
git commit -m "chore: add backend production build files (requirements, Dockerfile)"
```

---

### Task 4: Make Alembic read DATABASE_URL from environment

**Files:**
- Modify: `backend/alembic/env.py`

**Interfaces:**
- Consumes: `DATABASE_URL` env var (set in Render dashboard, Task 6)
- Produces: `alembic upgrade head` working against any `DATABASE_URL` — used in Task 6 (Render) and Task 7 (verification)

- [ ] **Step 1: Modify `backend/alembic/env.py`**

Replace the lines:

```python
config = context.config
if config.config_file_name is not None:
    fileConfig(config.config_file_name)
```

with:

```python
import os

config = context.config
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Allow DATABASE_URL env var to override alembic.ini's hardcoded URL (production)
if "DATABASE_URL" in os.environ:
    config.set_main_option("sqlalchemy.url", os.environ["DATABASE_URL"])
```

- [ ] **Step 2: Test locally that the override works**

Run (adjust if you have no local Postgres — the failure mode we're testing is URL selection, so an unreachable URL is fine):

```bash
cd "D:\AGENTIC_ AI\qasim\E-commerce-website\backend"
DATABASE_URL="postgresql://fake:fake@localhost:1/fake" alembic current
```

Expected: attempts to connect to `localhost:1` (connection error), NOT the localhost:5432 from alembic.ini — proving the env override is used.

- [ ] **Step 3: Commit**

```bash
cd "D:\AGENTIC_ AI\qasim\E-commerce-website"
git add backend/alembic/env.py
git commit -m "feat: allow alembic to read DATABASE_URL from environment"
```

---

### Task 5: Prepare frontend for static hosting (SPA rewrite rules)

**Files:**
- Modify: `frontend/vite.config.ts` (add base option if needed — check Step 1)
- Create: `frontend/render.yaml` (blueprint, optional — recommended for reproducibility)

**Interfaces:**
- Consumes: nothing new
- Produces: build output `frontend/dist` and a `render.yaml` blueprint describing the static site + web service + env vars — used by Task 6 (deploy) and Task 8 (rewrite rules)

- [ ] **Step 1: Confirm no `base` change needed**

The SPA uses relative `/api` and root-relative asset paths. Check `frontend/index.html` and `vite.config.ts` — the build works as-is (no `base` option needed since we serve at the apex domain root). No change required. If you later serve from a subpath, add `base: '/'`.

- [ ] **Step 2: Create `frontend/render.yaml`**

```yaml
# Render Blueprint — Al-Noor Perfumes
# Docs: https://render.com/docs/blueprint-spec

services:
  - type: web
    name: al-noor-api
    runtime: docker
    repo: https://github.com/<YOUR_GITHUB_USERNAME>/al-noor-perfumes
    dockerfilePath: ./backend/Dockerfile
    rootDir: ./backend
    plan: starter        # always-on, ~$7/mo — DO NOT use free (spins down)
    envVars:
      - key: DATABASE_URL
        sync: false      # set manually in dashboard (secret)
      - key: CLOUDINARY_CLOUD_NAME
        value: nvyfjfhb
      - key: CLOUDINARY_API_KEY
        value: 844262341255126
      - key: CLOUDINARY_API_SECRET
        sync: false      # set manually (regenerate in Cloudinary console)
      - key: JWT_SECRET
        sync: false      # set manually (fresh random secret)
      - key: JWT_ACCESS_TOKEN_EXPIRE_MINUTES
        value: 15
      - key: JWT_REFRESH_TOKEN_EXPIRE_DAYS
        value: 7
      - key: BASE_URL
        value: https://alnoorperfumes.com
      - key: CART_ENCRYPTION_KEY
        sync: false      # set manually (fresh Fernet key)

  - type: static
    name: al-noor-frontend
    repo: https://github.com/<YOUR_GITHUB_USERNAME>/al-noor-perfumes
    rootDir: ./frontend
    buildCommand: npm ci && npm run build
    publishPath: ./dist
    routes:
      - type: rewrite
        source: /api/*
        destination: https://al-noor-api.onrender.com/api/*   # replaced in Task 8 with real hostname
```

- [ ] **Step 3: Commit**

```bash
cd "D:\AGENTIC_ AI\qasim\E-commerce-website"
git add frontend/render.yaml
git commit -m "chore: add Render blueprint for static site and API"
```

---

### Task 6: Create the Render services and set environment variables

**Files:** (dashboard config only)

**Interfaces:**
- Consumes: Task 1 (accounts), Task 2 (repo), Task 3/4/5 (build files)
- Produces: live `al-noor-api` web service and `al-noor-frontend` static site with `onrender.com` URLs; env vars set; used by Task 7 (verify) and Task 8 (domain)

- [ ] **Step 1: Create the backend web service**

  1. Render dashboard → **New +** → **Web Service** → connect your GitHub account and select `al-noor-perfumes`.
  2. **Runtime:** Docker (Render will use `backend/Dockerfile`). Set **Root Directory:** `backend`.
  3. **Name:** `al-noor-api`. **Region:** Frankfurt (EU Central) or Singapore — pick the one you prefer; either is fine.
  4. **Instance Type:** **Starter** (~$7/mo) — this is the paid always-on tier. (You'll enter card details now.)
     - **Phase 0 (demo):** choose the **Free** instance instead — no card needed. It spins down after 15 min idle with a 30–50 s cold boot; fine for a demo, NOT for a live store.
  5. **Health Check Path:** `/health`.
  6. Create the service. First deploy will run `alembic upgrade head` (via Docker CMD) then start uvicorn.

- [ ] **Step 2: Set backend environment variables**

  In the service → **Environment** tab, add:

  | Key | Value |
  |---|---|
  | `DATABASE_URL` | your Neon connection string from `deploy-notes.txt` |
  | `CLOUDINARY_CLOUD_NAME` | `nvyfjfhb` |
  | `CLOUDINARY_API_KEY` | `844262341255126` |
  | `CLOUDINARY_API_SECRET` | **the freshly regenerated secret** from Task 1 |
  | `JWT_SECRET` | `openssl rand -hex 64` output (run locally) |
  | `JWT_ACCESS_TOKEN_EXPIRE_MINUTES` | `15` |
  | `JWT_REFRESH_TOKEN_EXPIRE_DAYS` | `7` |
  | `BASE_URL` | `https://alnoorperfumes.com` (temporarily `https://al-noor-frontend.onrender.com` until Task 8 — see note below) |
  | `CART_ENCRYPTION_KEY` | `python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"` output |

  > **BASE_URL note:** The backend's CORS allowlist uses `BASE_URL` (`backend/app/main.py:29-34`). Until the custom domain is live (Task 8), set it to your frontend's `onrender.com` URL so the browser isn't blocked; change it to `https://alnoorperfumes.com` in Task 8.

  Generate secrets locally:

```bash
# JWT_SECRET
openssl rand -hex 64
# CART_ENCRYPTION_KEY (run from backend venv)
python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"
```

  Save both outputs to `deploy-notes.txt`. Click **Save Changes** → service redeploys.

- [ ] **Step 3: Create the static site**

  1. Render dashboard → **New +** → **Static Site** → select the same repo.
  2. **Name:** `al-noor-frontend`. **Root Directory:** `frontend`.
  3. **Build Command:** `npm ci && npm run build`. **Publish Directory:** `dist`.
  4. **Environment:** none needed (SPA uses relative `/api`).
  5. Create. First build takes a few minutes. Expected: green deploy; URL `https://al-noor-frontend.onrender.com` serves the SPA.

- [ ] **Step 4: Verify the backend alone**

```bash
curl -s https://al-noor-api.onrender.com/health
```

Expected: `{"status":"healthy"}`

- [ ] **Step 5: Verify the frontend loads**

  Open `https://al-noor-frontend.onrender.com` in a browser. Expected: the store page renders (products may 404 until the rewrite rule in Task 8, or if CORS blocks — expected at this stage).

- [ ] **Step 6: Commit (dashboard-only; nothing to commit).** Note the two `onrender.com` URLs in `deploy-notes.txt`.

---

### Task 7: Seed the production database

**Files:** (no code changes — uses `backend/app/seed.py`)

**Interfaces:**
- Consumes: Task 6 (live service + `DATABASE_URL`)
- Produces: `admin` user + sample reviews in the Neon DB

- [ ] **Step 1: Run the seed against production**

  Use Render's **Shell** tab on the `al-noor-api` service (dashboard → service → Shell), or run locally with your Neon URL:

```bash
cd "D:\AGENTIC_ AI\qasim\E-commerce-website\backend"
DATABASE_URL="<your-neon-url>" python -m app.seed
```

Expected output:
```
[OK] Admin user seeded successfully.
  Username: admin
  Password: (the ADMIN_INITIAL_PASSWORD you supplied)
  NOTE: Change password on first login.
[OK] Seeded 6 sample reviews.
```

- [ ] **Step 2: Verify the data exists**

  In Neon dashboard → **SQL Editor**, run:

```sql
SELECT username, must_change_password FROM admin;
SELECT count(*) FROM reviews;
```

Expected: 1 admin row; 6 reviews.

- [ ] **Step 3b (Demo only): Add sample products so the store isn't empty**

  In the admin panel (`/admin`), create 3–5 products with real images (upload via the panel — they go to Cloudinary) and mark 1–2 as "top seller". This makes the demo look like a real store. (Skip for production — you'll add real products yourself.)

- [ ] **Step 3: Change the admin password**

  Log in at `https://al-noor-frontend.onrender.com/admin` with `admin` and the `ADMIN_INITIAL_PASSWORD` you set → you'll be forced to change it before anything else works. **Use a strong unique password.**

- [ ] **Step 4: Commit (nothing to commit — DB only).**

---

### Task 8: Point the domain and wire up the /api rewrite

**Files:**
- Modify: `frontend/render.yaml` (rewrite destination, optional if using dashboard)
- (dashboard config)

**Interfaces:**
- Consumes: Task 6 services + URLs; Task 1 Porkbun access
- Produces: `alnoorperfumes.com` serving the SPA with `/api/*` → API, HTTPS enabled

- [ ] **Step 1: Add the custom domain to the static site**

  Render → `al-noor-frontend` → **Settings** → **Custom Domains** → add `alnoorperfumes.com`. Render will show a required DNS record (a `CNAME` for `alnoorperfumes.com` → `al-noor-frontend.onrender.com`).

- [ ] **Step 2: Add the DNS record in Porkbun**

  Porkbun dashboard → the domain → **DNS Records** → Add:

  | Type | Host | Answer |
  |---|---|---|
  | CNAME | `@` (or `alnoorperfumes.com` per Render's instruction) | `al-noor-frontend.onrender.com` |

  Render's setup page tells you the exact target — follow it. DNS can take minutes–48h to propagate, usually < 1h.

- [ ] **Step 3: Add the `/api` rewrite rule**

  Option A — Render dashboard (recommended): `al-noor-frontend` → **Settings** → **Redirects and Rewrites** → add:

  - **Source:** `/api/*`
  - **Destination:** `https://al-noor-api.onrender.com/api/:splat` — or follow Render's exact format (docs show `source` / `destination` / `action: Rewrite`)
  - **Action:** Rewrite

  Option B — `render.yaml` (if you used the blueprint): set the static site's `routes` to rewrite `/api/*` to `https://al-noor-api.onrender.com/api/*` and push. (Blueprint rewrites deploy with the site.)

- [ ] **Step 4: Update `BASE_URL` to the custom domain**

  Render → `al-noor-api` → **Environment** → set `BASE_URL=https://alnoorperfumes.com` → Save → redeploy.

  > **Phase 0 (demo):** Skip Steps 1–2 and this step — keep `BASE_URL` as `https://al-noor-frontend.onrender.com`. Only Step 3 (rewrite rule) is needed for the demo.

- [ ] **Step 5: Verify end-to-end**

```bash
curl -s https://alnoorperfumes.com/api/products | head -c 300
```

Expected: JSON array of products (or `[]` if empty). Then open `https://alnoorperfumes.com` in a browser: store loads, product images appear (Cloudinary), cart works, admin login works.

- [ ] **Step 6: Commit (dashboard config; nothing in repo unless you used render.yaml — commit that with the URL fix).**

---

### Task 9: Production verification checklist

**Files:** (none)

**Interfaces:**
- Consumes: all previous tasks
- Produces: signed-off production deployment

- [ ] **Step 1: HTTPS + domain**

  Open `https://alnoorperfumes.com` — padlock icon (valid cert), SPA loads, no mixed-content warnings.

- [ ] **Step 2: API through the domain**

  `curl -s https://alnoorperfumes.com/api/products` → JSON. Also `curl -s https://alnoorperfumes.com/api/admin/dashboard` → 401 (auth required — expected; proves routing works and auth guards are live).

- [ ] **Step 3: Product images from Cloudinary**

  On the homepage, confirm product images load (Cloudinary URLs). If missing, check `CLOUDINARY_*` env vars.

- [ ] **Step 4: Cart + order flow**

  Add an item to cart → update quantity → place an order (cash-on-delivery). Confirm order appears in `https://alnoorperfumes.com/admin` → Orders. (This writes to Neon — proves DB round-trip.)

- [ ] **Step 5: Admin auth**

  Login at `/admin` with your changed password; dashboard KPIs render; log out works (cookies same-origin — no CORS errors in DevTools console).

- [ ] **Step 6: Neon idle behavior (optional smoke test)**

  Leave the site idle > 5 min, then load a product page. First API call may take ~0.5 s extra (DB wake) — confirm it still succeeds.

- [ ] **Step 7: Auto-deploy on push (git-push → live)**

  Push a trivial change (e.g. edit the footer text) to `main` → both Render services redeploy automatically within minutes → site reflects the change.

- [ ] **Step 8: Secrets audit**

  Confirm in the Render dashboard that `DATABASE_URL`, `CLOUDINARY_API_SECRET`, `JWT_SECRET`, `CART_ENCRYPTION_KEY` are all set (not blank) and none of the committed `.env.example` values were reused. Confirm no `.env` is in the GitHub repo.

---

## Self-Review

**Spec coverage check** against `docs/superpowers/specs/2026-08-01-production-deployment-design.md`:

| Spec section | Plan task |
|---|---|
| §4.1 Domain (Porkbun, alnoorperfumes.com) | Task 1 (buy) + Task 8 (DNS) |
| §4.2 Frontend (Render static, free, custom domain, HTTPS) | Tasks 5, 6, 8 |
| §4.3 Backend (Render web service ~$7, env vars, migrations) | Tasks 3, 4, 6 |
| §4.4 Database (Neon free, connection, migration, PITR note) | Tasks 1, 6, 7 |
| §4.5 Secrets hygiene (fresh secrets, no .env in repo) | Tasks 1, 6, 9 |
| §5 Data flow (same-origin /api, cookies) | Task 8 (rewrite rule) + §Global Constraints |
| §6 Error handling (restarts, rollback, health check) | Task 6 (health path) + Task 9 |
| §7 Out of scope (render.yaml optional) | Task 5 (blueprint included, marked optional) |
| §8 Cost | Global Constraints |
| §9 Success criteria | Task 9 checklist |

**Placeholder scan:** No TBD/TODO; every step has exact commands, values, and expected output. The only intentional variable is `<YOUR_GITHUB_USERNAME>` (user-specific) and the render.yaml rewrite destination, both flagged with replacement instructions.

**Type/signature consistency:** `DATABASE_URL` env var name matches `config.py` and `env.py` change; `BASE_URL` matches `main.py` CORS usage; `alembic upgrade head` matches Task 4's env.py fix; seed command matches `app.seed:main`; `/health` endpoint exists at `backend/app/main.py:76`.
