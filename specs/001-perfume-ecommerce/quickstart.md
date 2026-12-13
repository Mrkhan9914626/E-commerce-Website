# Quickstart: Al-Noor Perfumes Development

**Branch**: `001-perfume-ecommerce` | **Date**: 2026-07-22

## Prerequisites

- Python 3.12+
- Node.js 18+
- Docker & Docker Compose
- `uv` (Python package manager)
- Cloudinary account (free tier) — for product image hosting

## Setup

### 1. Clone & Branch

```bash
git checkout 001-perfume-ecommerce
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment and install deps
uv venv
uv pip install -r requirements.txt

# Or with uv sync:
uv sync

# Copy environment file
cp .env.example .env
# Edit .env with your settings (database URL, Cloudinary credentials, etc.)

# Run database migrations
alembic upgrade head

# Seed admin user and initial data
python -m scripts.seed

# Start dev server
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

### 4. Infrastructure (Docker)

```bash
# Start PostgreSQL
docker compose up -d
```

No Redis, no MinIO, no Mailhog needed for v1. The only dependency is PostgreSQL.

## Environment Variables (.env)

```env
# Database
DATABASE_URL=postgresql://alnoor:alnoor@localhost:5432/alnoor_perfumes

# Cloudinary (for product images)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Auth
JWT_SECRET=generate-a-random-secret-here
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=15
JWT_REFRESH_TOKEN_EXPIRE_DAYS=7

# App
BASE_URL=http://localhost:5173
```

## Default Credentials

| Role | Username | Password |
|------|----------|----------|
| Admin | `admin` | set via `ADMIN_INITIAL_PASSWORD` before seeding (must be changed on first login) |

## Key URLs

| Service | URL |
|---------|-----|
| Frontend (dev) | http://localhost:5173 |
| API (dev) | http://localhost:8000 |
| API Docs | http://localhost:8000/docs |

## Development Commands

```bash
# Backend tests (watch mode)
cd backend && pytest -v --cov

# Frontend tests
cd frontend && npm test

# Lint
cd backend && ruff check .
cd frontend && npm run lint

# Type check
cd backend && mypy .
cd frontend && npx tsc --noEmit
```

## API Overview

All public endpoints are unauthenticated. Admin endpoints require JWT auth via HTTP-only cookies.

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /api/products | Public | List all products |
| GET | /api/products/{id} | Public | Product detail |
| GET | /api/cart | Public | Get cart |
| POST | /api/cart | Public | Add to cart |
| PATCH | /api/cart/items/{id} | Public | Update quantity |
| DELETE | /api/cart/items/{id} | Public | Remove item |
| POST | /api/orders | Public | Place order |
| GET | /api/orders/lookup/{id} | Public | Look up order |
| POST | /api/admin/login | Public | Admin login |
| POST | /api/admin/refresh | Public | Refresh token |
| POST | /api/admin/logout | Public | Logout |
| GET | /api/admin/me | Admin | Current admin |
| POST | /api/admin/products | Admin | Create product |
| PUT | /api/admin/products/{id} | Admin | Update product |
| DELETE | /api/admin/products/{id} | Admin | Delete product |
| GET | /api/admin/orders | Admin | List orders |
| GET | /api/admin/orders/{id} | Admin | Order detail |
| PATCH | /api/admin/orders/{id} | Admin | Update status |
