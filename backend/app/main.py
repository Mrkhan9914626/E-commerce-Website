from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.db import create_db_and_tables
from app.api import products, cart, orders, contact as contact_router, reviews
from app.api.admin import auth as admin_auth, products as admin_products, orders as admin_orders, contact_messages as admin_contact_messages, dashboard as admin_dashboard, frequent_customers as admin_frequent_customers
from app.middleware.rate_limit import RateLimitMiddleware


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Create database tables on startup."""
    create_db_and_tables()
    yield


app = FastAPI(
    title="Al-Noor Perfumes API",
    version="1.0.0",
    description="Backend API for Al-Noor Perfumes e-commerce website",
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.base_url,
        "http://localhost:5173",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Rate limiting middleware
app.add_middleware(RateLimitMiddleware)


# Global error handler — never leak internals
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={
            "error": {
                "code": "INTERNAL_ERROR",
                "message": "An unexpected error occurred. If this persists, contact support.",
            }
        },
    )


# Register routers
app.include_router(products.router)
app.include_router(cart.router)
app.include_router(orders.router)
app.include_router(admin_auth.router)
app.include_router(admin_products.router)
app.include_router(admin_orders.router)
app.include_router(contact_router.router)
app.include_router(reviews.router)
app.include_router(admin_contact_messages.router)
app.include_router(admin_dashboard.router)
app.include_router(admin_frequent_customers.router)


@app.get("/")
def root():
    return {"message": "Al-Noor Perfumes API", "version": "1.0.0"}


@app.get("/health")
def health():
    return {"status": "healthy"}
