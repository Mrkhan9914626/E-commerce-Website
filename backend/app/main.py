import logging
import uuid
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.logging_config import configure_logging
from app.api import products, cart, orders, contact as contact_router, reviews
from app.api.admin import auth as admin_auth, products as admin_products, orders as admin_orders, contact_messages as admin_contact_messages, dashboard as admin_dashboard, frequent_customers as admin_frequent_customers, reviews as admin_reviews
from app.middleware.rate_limit import RateLimitMiddleware


logger = logging.getLogger("alnoor")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup. Schema is owned by Alembic (`alembic upgrade head`)."""
    configure_logging(settings.log_level)
    logger.info("Al-Noor Perfumes API starting")
    yield


app = FastAPI(
    title="Al-Noor Perfumes API",
    version="1.0.0",
    description="Backend API for Al-Noor Perfumes e-commerce website",
    lifespan=lifespan,
)

# Rate limiting middleware
app.add_middleware(RateLimitMiddleware)


# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def reject_cross_origin_admin_writes(request: Request, call_next):
    if (request.url.path.startswith("/api/admin/")
            and request.url.path != "/api/admin/login"
            and request.method not in {"GET", "HEAD", "OPTIONS"}
            and ("access_token" in request.cookies or "refresh_token" in request.cookies)):
        origin = request.headers.get("origin")
        if origin not in settings.allowed_origins and origin != str(request.base_url).rstrip("/"):
            return JSONResponse(
                status_code=403,
                content={"error": {"code": "FORBIDDEN", "message": "Cross-origin admin request rejected."}},
            )
    return await call_next(request)


MAX_PRODUCT_REQUEST_BYTES = 6 * 1024 * 1024


@app.middleware("http")
async def limit_product_upload_body(request: Request, call_next):
    if request.method == "POST" and request.url.path == "/api/admin/products":
        chunks = []
        size = 0
        async for chunk in request.stream():
            size += len(chunk)
            if size > MAX_PRODUCT_REQUEST_BYTES:
                return JSONResponse(
                    status_code=413,
                    content={"error": {"code": "PAYLOAD_TOO_LARGE", "message": "Product upload exceeds the request size limit."}},
                )
            chunks.append(chunk)
        request._body = b"".join(chunks)
    return await call_next(request)

# Global error handler — never leak internals
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    # A short id ties the customer-facing message to the logged traceback.
    error_id = uuid.uuid4().hex[:12]
    logger.exception(
        "Unhandled error [%s] on %s %s", error_id, request.method, request.url.path
    )
    return JSONResponse(
        status_code=500,
        content={
            "error": {
                "code": "INTERNAL_ERROR",
                "message": (
                    "An unexpected error occurred. If this persists, contact "
                    f"support and quote reference {error_id}."
                ),
                "reference": error_id,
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
app.include_router(admin_reviews.router)


@app.get("/")
def root():
    return {"message": "Al-Noor Perfumes API", "version": "1.0.0"}


@app.get("/health")
def health():
    return {"status": "healthy"}
